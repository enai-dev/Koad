import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '../lib/supabase'

// ---------- TXOKOS ----------
export function useTxokos(groupId) {
  return useQuery({
    queryKey: ['txokos', groupId],
    enabled: !!groupId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('txokos')
        .select('*')
        .eq('group_id', groupId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

export function useTxoko(txokoId) {
  return useQuery({
    queryKey: ['txoko', txokoId],
    enabled: !!txokoId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('txokos')
        .select('*')
        .eq('id', txokoId)
        .single()
      if (error) throw error
      return data
    },
  })
}

export function useCreateTxoko() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ groupId, userId, name, address, notes, photo_path }) => {
      const { data, error } = await supabase
        .from('txokos')
        .insert({ group_id: groupId, created_by: userId, name, address, notes, photo_path })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (_d, v) => qc.invalidateQueries({ queryKey: ['txokos', v.groupId] }),
  })
}

export function useUpdateTxoko() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ txokoId, updates }) => {
      const { data, error } = await supabase
        .from('txokos')
        .update(updates)
        .eq('id', txokoId)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (d) => {
      qc.invalidateQueries({ queryKey: ['txoko', d.id] })
      qc.invalidateQueries({ queryKey: ['txokos', d.group_id] })
    },
  })
}

export function useDeleteTxoko() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ txokoId, groupId }) => {
      const { error } = await supabase.from('txokos').delete().eq('id', txokoId)
      if (error) throw error
      return { groupId }
    },
    onSuccess: (d) => qc.invalidateQueries({ queryKey: ['txokos', d.groupId] }),
  })
}

// ---------- COMPRAS ----------
export function useTxokoPurchases(txokoId) {
  return useQuery({
    queryKey: ['txoko-purchases', txokoId],
    enabled: !!txokoId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('txoko_purchases')
        .select('*, purchase_votes(user_id, vote), profiles(id, username)')
        .eq('txoko_id', txokoId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

export function useCreatePurchase() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ txokoId, userId, title, description, price, photo_path }) => {
      const { data, error } = await supabase
        .from('txoko_purchases')
        .insert({ txoko_id: txokoId, created_by: userId, title, description, price: price || null, photo_path })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (d) => qc.invalidateQueries({ queryKey: ['txoko-purchases', d.txoko_id] }),
  })
}

export function useVotePurchase() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ purchaseId, userId, vote }) => {
      const { data, error } = await supabase
        .from('purchase_votes')
        .upsert({ purchase_id: purchaseId, user_id: userId, vote }, { onConflict: 'purchase_id,user_id' })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['txoko-purchases'] })
    },
  })
}

export function useMarkPurchasePaid() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ purchaseId }) => {
      const { data, error } = await supabase
        .from('txoko_purchases')
        .update({ status: 'paid', paid_at: new Date().toISOString() })
        .eq('id', purchaseId)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['txoko-purchases'] }),
  })
}

export function useCancelPurchase() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ purchaseId }) => {
      const { data, error } = await supabase
        .from('txoko_purchases')
        .update({ status: 'cancelled' })
        .eq('id', purchaseId)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['txoko-purchases'] }),
  })
}

// ---------- TAREAS ----------
export function useTxokoTasks(txokoId) {
  return useQuery({
    queryKey: ['txoko-tasks', txokoId],
    enabled: !!txokoId,
    queryFn: async () => {
      const { data, error } = await supabase
        .from('txoko_tasks')
        .select('*, profiles(id, username), txoko_task_done_by(user_id)')
        .eq('txoko_id', txokoId)
        .order('created_at', { ascending: false })
      if (error) throw error
      return data
    },
  })
}

export function useCreateTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ txokoId, userId, title, description, assigned_to }) => {
      const { data, error } = await supabase
        .from('txoko_tasks')
        .insert({ txoko_id: txokoId, created_by: userId, title, description, assigned_to: assigned_to || null })
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: (d) => qc.invalidateQueries({ queryKey: ['txoko-tasks', d.txoko_id] }),
  })
}

export function useMarkTaskDone() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ taskId, userId }) => {
      const { error: e1 } = await supabase
        .from('txoko_task_done_by')
        .upsert({ task_id: taskId, user_id: userId }, { onConflict: 'task_id,user_id' })
      if (e1) throw e1
      const { data, error } = await supabase
        .from('txoko_tasks')
        .update({ status: 'done', done_at: new Date().toISOString() })
        .eq('id', taskId)
        .select()
        .single()
      if (error) throw error
      return data
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['txoko-tasks'] }),
  })
}

export function useDeleteTask() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async ({ taskId }) => {
      const { error } = await supabase.from('txoko_tasks').delete().eq('id', taskId)
      if (error) throw error
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['txoko-tasks'] }),
  })
}