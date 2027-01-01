import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

export function useExpenses(groupId) {
  return useQuery({
    queryKey: ['expenses', groupId],
    enabled: !!groupId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('expenses')
        .select('*, paid_by_profile:profiles!expenses_paid_by_fkey(id, username), expense_shares(user_id, profiles(id, username))')
        .eq('group_id', groupId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

export function useCreateExpense() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ groupId, createdBy, title, amount, paidBy, shares }) => {
      const { data: exp, error: e1 } = await supabase
        .from('expenses')
        .insert({ group_id: groupId, created_by: createdBy, title, amount, paid_by: paidBy })
        .select()
        .single()
      if (e1) throw e1
      if (shares?.length) {
        const rows = shares.map((uid) => ({ expense_id: exp.id, user_id: uid }))
        const { error: e2 } = await supabase.from('expense_shares').insert(rows)
        if (e2) throw e2
      }
      return exp
    },
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ['expenses', v.groupId] }),
  })
}

export function useDeleteExpense() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ expenseId, groupId }) => {
      const { error } = await supabase.from('expenses').delete().eq('id', expenseId)
      if (error) throw error
      return groupId
    },
    onSuccess: (groupId) => qc.invalidateQueries({ queryKey: ['expenses', groupId] }),
  })
}

export function useGroupBalances(groupId) {
  return useQuery({
    queryKey: ['group-balances', groupId],
    enabled: !!groupId,
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_group_balances', { p_group_id: groupId })
      if (error) throw error
      return data
    },
  })
}

export function useSettlements(groupId) {
  return useQuery({
    queryKey: ['settlements', groupId],
    enabled: !!groupId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('settlements')
        .select('*, from_profile:profiles!settlements_from_user_fkey(username), to_profile:profiles!settlements_to_user_fkey(username)')
        .eq('group_id', groupId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

export function useCreateSettlement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ groupId, fromUser, toUser, amount, createdBy }) => {
      const { data, error } = await supabase
        .from('settlements')
        .insert({ group_id: groupId, from_user: fromUser, to_user: toUser, amount, created_by: createdBy })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (_d, v) => {
      qc.invalidateQueries({ queryKey: ['settlements', v.groupId] })
      qc.invalidateQueries({ queryKey: ['group-balances', v.groupId] })
    },
  })
}

export function useDeleteSettlement() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, groupId }) => {
      const { error } = await supabase.from('settlements').delete().eq('id', id)
      if (error) throw error
      return groupId
    },
    onSuccess: (groupId) => {
      qc.invalidateQueries({ queryKey: ['settlements', groupId] })
      qc.invalidateQueries({ queryKey: ['group-balances', groupId] })
    },
  })
}