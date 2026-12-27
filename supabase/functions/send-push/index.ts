import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import webpush from 'https://esm.sh/web-push@3.6.7'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const vapidPublic = Deno.env.get('VAPID_PUBLIC_KEY')
    const vapidPrivate = Deno.env.get('VAPID_PRIVATE_KEY')
    const vapidSubject = Deno.env.get('VAPID_SUBJECT') || 'mailto:tu@email.com'

    console.log('Secrets check:', {
      hasUrl: !!supabaseUrl,
      hasServiceKey: !!serviceRoleKey,
      hasVapidPublic: !!vapidPublic,
      hasVapidPrivate: !!vapidPrivate,
      vapidSubject,
    })

    if (!vapidPublic || !vapidPrivate) {
      throw new Error('Faltan VAPID_PUBLIC_KEY o VAPID_PRIVATE_KEY en Secrets')
    }

    webpush.setVapidDetails(vapidSubject, vapidPublic, vapidPrivate)

    const supabase = createClient(supabaseUrl, serviceRoleKey)

    const body = await req.json()
    const { userIds, title, body: msgBody, url, tag } = body

    if (!Array.isArray(userIds) || userIds.length === 0) {
      return new Response(JSON.stringify({ error: 'userIds requerido' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      })
    }

    const { data: subs, error } = await supabase
      .from('push_subscriptions')
      .select('*')
      .in('user_id', userIds)

    if (error) throw new Error('DB error: ' + error.message)

    console.log('Subs encontradas:', subs?.length || 0)

    const payload = JSON.stringify({
      title: title || 'Koad',
      body: msgBody || '',
      data: { url: url || '/' },
      tag,
    })

    const results = []
    for (const sub of subs || []) {
      const pushSub = {
        endpoint: sub.endpoint,
        keys: { p256dh: sub.p256dh, auth: sub.auth },
      }
      try {
        await webpush.sendNotification(pushSub, payload)
        results.push({ user_id: sub.user_id, ok: true })
      } catch (err: any) {
        const statusCode = err?.statusCode
        console.error('Push error:', statusCode, err?.body || err?.message)
        results.push({ user_id: sub.user_id, ok: false, statusCode })
        if (statusCode === 404 || statusCode === 410) {
          await supabase.from('push_subscriptions').delete().eq('id', sub.id)
        }
      }
    }

    return new Response(JSON.stringify({ sent: results.length, results }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  } catch (err: any) {
    console.error('FATAL:', err?.message, err?.stack)
    return new Response(JSON.stringify({ error: err?.message || String(err) }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    })
  }
})