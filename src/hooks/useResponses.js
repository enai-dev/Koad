import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export function useResponses(eventId) {
  return useQuery({
    queryKey: ['responses', eventId],
    enabled: !!eventId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('event_responses')
        .select('*, profiles(id, username, avatar_url, push_enabled)')
        .eq('event_id', eventId)
      if (error) throw error
      return data
    },
  })
}

export function useSetResponse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ eventId, userId, response, comment }) => {
      const { data, error } = await supabase
        .from('event_responses')
        .upsert(
          {
            event_id: eventId,
            user_id: userId,
            response,
            comment: comment || null,
            responded_at: new Date().toISOString(),
          },
          { onConflict: 'event_id,user_id' }
        )
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['responses', vars.eventId] })
      qc.invalidateQueries({ queryKey: ['event', vars.eventId] })
    },
  })
}

export function useDeleteResponse() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ eventId, userId }) => {
      const { error } = await supabase
        .from('event_responses')
        .delete()
        .eq('event_id', eventId)
        .eq('user_id', userId)
      if (error) throw error
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['responses', vars.eventId] })
    },
  })
}