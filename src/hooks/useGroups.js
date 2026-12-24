import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export function useGroups(userId) {
  return useQuery({
    queryKey: ['groups', userId],
    enabled: !!userId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('group_members')
        .select('role, groups(*)')
        .eq('user_id', userId)
      if (error) throw error
      return data.map((m) => ({ ...m.groups, role: m.role }))
    },
  })
}

export function useGroupMembers(groupId) {
  return useQuery({
    queryKey: ['group-members', groupId],
    enabled: !!groupId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('group_members')
        .select('role, joined_at, profiles(id, username, avatar_url, push_enabled)')
        .eq('group_id', groupId)
      if (error) throw error
      return data.map((m) => ({ ...m.profiles, role: m.role, joined_at: m.joined_at }))
    },
  })
}

export function useCreateGroup() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ name, userId }) => {
      const { data, error } = await supabase
        .from('groups')
        .insert({ name, created_by: userId })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups'] })
    },
  })
}

export function useJoinGroup() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ code }) => {
      const { data, error } = await supabase.rpc('join_group_by_code', { p_code: code })
      if (error) throw new Error(error.message)
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['groups'] })
    },
  })
}