import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

async function getSignedUrls(paths) {
  if (!paths.length) return {}
  const { data, error } = await supabase.storage
    .from('event-photos')
    .createSignedUrls(paths, 3600) // 1h
  if (error) throw error
  const map = {}
  for (const item of data) {
    map[item.path] = item.signedUrl
  }
  return map
}

export function useEventPhotos(eventId) {
  return useQuery({
    queryKey: ['event-photos', eventId],
    enabled: !!eventId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('event_photos')
        .select('*, profiles(id, username, avatar_url)')
        .eq('event_id', eventId)
        .order('created_at', { ascending: false })
      if (error) throw error

      const paths = data.map((p) => p.storage_path)
      const urlMap = await getSignedUrls(paths)

      return data.map((p) => ({ ...p, url: urlMap[p.storage_path] }))
    },
  })
}

export function useUploadPhotos() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ eventId, userId, files }) => {
      const uploaded = []
      for (const file of files) {
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`"${file.name}" supera los 5 MB`)
        }
        const ext = file.name.split('.').pop() || 'jpg'
        const path = `${eventId}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`

        const { error: upErr } = await supabase.storage
          .from('event-photos')
          .upload(path, file)
        if (upErr) throw upErr

        const { error: dbErr } = await supabase
          .from('event_photos')
          .insert({
            event_id: eventId,
            uploaded_by: userId,
            storage_path: path,
          })
        if (dbErr) {
          // rollback storage si falla la DB
          await supabase.storage.from('event-photos').remove([path])
          throw dbErr
        }
        uploaded.push(path)
      }
      return uploaded
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['event-photos', vars.eventId] })
    },
  })
}

export function useDeletePhoto() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ photo }) => {
      const { error: dbErr } = await supabase
        .from('event_photos')
        .delete()
        .eq('id', photo.id)
      if (dbErr) throw dbErr

      const { error: stErr } = await supabase.storage
        .from('event-photos')
        .remove([photo.storage_path])
      if (stErr) throw stErr
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['event-photos', vars.photo.event_id] })
    },
  })
}