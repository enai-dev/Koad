import { supabase } from './supabase'

export async function sendPush({ userIds, title, body, url, tag }) {
  const { data, error } = await supabase.functions.invoke('send-push', {
    body: { userIds, title, body, url, tag },
  })
  if (error) console.error('sendPush error:', error)
  return data
}