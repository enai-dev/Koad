import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'
import { sendPush } from '../lib/notify'

export function useEvents(groupId) {
  return useQuery({
    queryKey: ['events', groupId],
    enabled: !!groupId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*, event_responses(user_id, response)')
        .eq('group_id', groupId)
        .order('starts_at', { ascending: true })
      if (error) throw error
      return data
    },
  })
}

export function useEvent(eventId) {
  return useQuery({
    queryKey: ['event', eventId],
    enabled: !!eventId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .single()
      if (error) throw error
      return data
    },
  })
}

export function useCreateEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ groupId, userId, title, description, location, startsAt }) => {
      const { data, error } = await supabase
        .from('events')
        .insert({
          group_id: groupId,
          created_by: userId,
          title,
          description: description || null,
          location: location || null,
          starts_at: startsAt,
        })
        .select()
        .single()
      if (error) throw error

      // Notificar a los demás miembros del grupo
      try {
        const { data: members } = await supabase
          .from('group_members')
          .select('user_id')
          .eq('group_id', groupId)

        const userIds = (members || [])
          .map((m) => m.user_id)
          .filter((id) => id !== userId)

        if (userIds.length > 0) {
          const dateStr = new Date(startsAt).toLocaleString('es-ES', {
            dateStyle: 'medium',
            timeStyle: 'short',
          })
          await sendPush({
            userIds,
            title: `Nuevo plan: ${title}`,
            body: `${location ? location + ' · ' : ''}${dateStr}`,
            url: `/events/${data.id}`,
            tag: `event-${data.id}`,
          })
        }
      } catch (notifyErr) {
        console.warn('Error notificando nuevo plan:', notifyErr)
      }

      return data
    },
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['events', vars.groupId] })
    },
  })
}

export function useUpdateEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ eventId, updates }) => {
      const { data, error } = await supabase
        .from('events')
        .update(updates)
        .eq('id', eventId)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['event', data.id] })
      qc.invalidateQueries({ queryKey: ['events', data.group_id] })
    },
  })
}

export function useCancelEvent() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ eventId }) => {
      const { data, error } = await supabase
        .from('events')
        .update({ status: 'cancelled' })
        .eq('id', eventId)
        .select()
        .single()
      if (error) throw error

      // Notificar a los demás miembros del grupo
      try {
        const { data: members } = await supabase
          .from('group_members')
          .select('user_id')
          .eq('group_id', data.group_id)

        const userIds = (members || [])
          .map((m) => m.user_id)
          .filter((id) => id !== data.created_by)

        if (userIds.length > 0) {
          await sendPush({
            userIds,
            title: `Plan cancelado: ${data.title}`,
            body: 'El organizador ha cancelado este plan',
            url: `/events/${data.id}`,
            tag: `event-${data.id}-cancelled`,
          })
        }
      } catch (notifyErr) {
        console.warn('Error notificando cancelación:', notifyErr)
      }

      return data
    },
    onSuccess: (data) => {
      qc.invalidateQueries({ queryKey: ['event', data.id] })
      qc.invalidateQueries({ queryKey: ['events', data.group_id] })
    },
  })
}