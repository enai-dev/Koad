import { useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Plus, Trash2, Wallet, ArrowRight, CheckCircle2, History } from 'lucide-react'
import { useAuthContext } from '../context/AuthContext'
import { useGroupMembers } from '../hooks/useGroups'
import {
  useExpenses, useCreateExpense, useDeleteExpense,
  useGroupBalances, useSettlements, useCreateSettlement, useDeleteSettlement
} from '../hooks/useExpenses'
import PageContainer from '../components/PageContainer'
import Card from '../components/ui/Card'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'

function computeTransfers(creditors = [], debtors = []) {
  const c = creditors.map((x) => ({ ...x, remaining: x.balance }))
  const d = debtors.map((x) => ({ ...x, remaining: x.debt }))
  const transfers = []
  let i = 0, j = 0
  while (i < c.length && j < d.length) {
    const amount = Math.min(c[i].remaining, d[j].remaining)
    if (amount > 0.005) {
      transfers.push({
        from: { user_id: d[j].user_id, username: d[j].username },
        to: { user_id: c[i].user_id, username: c[i].username },
        amount: Math.round(amount * 100) / 100,
      })
    }
    c[i].remaining -= amount
    d[j].remaining -= amount
    if (c[i].remaining <= 0.005) i++
    if (d[j].remaining <= 0.005) j++
  }
  return transfers
}

export default function Expenses() {
  const { groupId } = useParams()
  const { session } = useAuthContext()
  const userId = session.user.id
  const { data: members = [] } = useGroupMembers(groupId)
  const { data: expenses = [], isLoading } = useExpenses(groupId)
  const { data: balancesData } = useGroupBalances(groupId)
  const { data: settlements = [] } = useSettlements(groupId)
  const createExpense = useCreateExpense()
  const deleteExpense = useDeleteExpense()
  const createSettlement = useCreateSettlement()
  const deleteSettlement = useDeleteSettlement()

  const [showForm, setShowForm] = useState(false)
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [paidBy, setPaidBy] = useState(userId)
  const [shares, setShares] = useState(members.map((m) => m.id))

  function toggleShare(id) {
    setShares((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id])
  }

  async function handleCreate(e) {
    e.preventDefault()
    if (!shares.length) return
    await createExpense.mutateAsync({
      groupId, createdBy: userId, title,
      amount: parseFloat(amount),
      paidBy,
      shares,
    })
    setTitle(''); setAmount(''); setPaidBy(userId); setShares(members.map((m) => m.id)); setShowForm(false)
  }

  const balances = balancesData?.balances || []
  const transfers = computeTransfers(
    balancesData?.transfers?.creditors || [],
    balancesData?.transfers?.debtors || []
  )

  return (
    <PageContainer>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        <Link to={`/groups/${groupId}`} className="inline-flex items-center gap-2 text-sm text-neutral-400 hover:text-white transition">
          <ArrowLeft size={16} /> Volver al grupo
        </Link>

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-display font-semibold">Gastos</h1>
            <p className="text-sm text-neutral-400 mt-1">Haced las cuentas sin dramas</p>
          </div>
          <Button onClick={() => setShowForm(!showForm)} className="text-xs px-3 py-2">
            <Plus size={14} /> Añadir
          </Button>
        </div>

        {showForm && (
          <Card className="p-5 space-y-3">
            <form onSubmit={handleCreate} className="space-y-3">
              <Input placeholder="¿Qué ha sido? (ej. Cena, Taxi)" value={title} onChange={(e) => setTitle(e.target.value)} required />
              <Input type="number" step="0.01" min="0.01" placeholder="Importe €" value={amount} onChange={(e) => setAmount(e.target.value)} required />
              <div>
                <label className="text-xs uppercase tracking-wide text-neutral-500">Pagó</label>
                <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)} className="w-full mt-1 rounded-2xl bg-white/[0.04] border border-white/10 px-4 py-3 text-sm">
                  {members.map((m) => <option key={m.id} value={m.id}>{m.username}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs uppercase tracking-wide text-neutral-500">Dividir entre</label>
                <div className="flex flex-wrap gap-1.5 mt-1">
                  {members.map((m) => (
                    <button
                      type="button"
                      key={m.id}
                      onClick={() => toggleShare(m.id)}
                      className={`text-xs px-2.5 py-1 rounded-full border transition ${
                        shares.includes(m.id)
                          ? 'bg-indigo-500/20 border-indigo-500/40 text-indigo-200'
                          : 'bg-white/[0.03] border-white/10 text-neutral-400'
                      }`}
                    >
                      {m.username}
                    </button>
                  ))}
                </div>
              </div>
              <Button type="submit" className="w-full">Guardar gasto</Button>
            </form>
          </Card>
        )}

        {/* LIQUIDACIÓN */}
        <Card className="p-5 space-y-3">
          <h2 className="text-lg font-display font-semibold flex items-center gap-2">
            <Wallet size={18} className="text-indigo-400" /> Liquidación
          </h2>
          {transfers.length === 0 && (
            <p className="text-sm text-emerald-400 flex items-center gap-2">
              <CheckCircle2 size={16} /> Todo saldado. No hay deudas pendientes.
            </p>
          )}
          {transfers.map((t, i) => (
            <div key={i} className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-white/[0.03] border border-white/10">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-medium text-white">{t.from.username}</span>
                <ArrowRight size={14} className="text-neutral-500" />
                <span className="font-medium text-white">{t.to.username}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-indigo-300 font-display font-semibold">{t.amount.toFixed(2)} €</span>
                <button
                  onClick={() => createSettlement.mutateAsync({ groupId, fromUser: t.from.user_id, toUser: t.to.user_id, amount: t.amount, createdBy: userId })}
                  className="text-xs px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/25 transition"
                >
                  Marcar pagado
                </button>
              </div>
            </div>
          ))}
        </Card>

        {/* BALANCES */}
        {balances.length > 0 && (
          <Card className="p-5 space-y-2">
            <h2 className="text-lg font-display font-semibold">Balances</h2>
            {balances.map((b) => (
              <div key={b.user_id} className="flex justify-between text-sm">
                <span>{b.username}</span>
                <span className={b.balance > 0 ? 'text-emerald-400' : b.balance < 0 ? 'text-rose-400' : 'text-neutral-500'}>
                  {b.balance > 0 ? '+' : ''}{b.balance.toFixed(2)} €
                </span>
              </div>
            ))}
          </Card>
        )}

        {/* HISTORIAL DE GASTOS */}
        <section className="space-y-3">
          <h2 className="text-lg font-display font-semibold">Gastos</h2>
          {isLoading && <p className="text-neutral-500 text-sm">Cargando...</p>}
          {!isLoading && expenses.length === 0 && (
            <Card className="p-4 text-sm text-neutral-500">Aún no hay gastos.</Card>
          )}
          {expenses.map((ex) => (
            <Card key={ex.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="font-medium text-white">{ex.title}</div>
                  <div className="text-xs text-neutral-400 mt-0.5">
                    Pagó {ex.paid_by_profile?.username} · {ex.amount.toFixed(2)} € · entre {ex.expense_shares?.length || 0}
                  </div>
                </div>
                {ex.created_by === userId && (
                  <button
                    onClick={() => deleteExpense.mutateAsync({ expenseId: ex.id, groupId })}
                    className="p-2 rounded-xl bg-white/[0.04] border border-white/10 text-neutral-400 hover:text-red-400 transition"
                  >
                    <Trash2 size={14} />
                  </button>
                )}
              </div>
            </Card>
          ))}
        </section>

        {/* HISTORIAL DE PAGOS */}
        {settlements.length > 0 && (
          <section className="space-y-3">
            <h2 className="text-lg font-display font-semibold flex items-center gap-2">
              <History size={18} className="text-neutral-400" /> Pagos registrados
            </h2>
            {settlements.map((s) => (
              <Card key={s.id} className="p-3 opacity-70">
                <div className="flex items-center justify-between">
                  <span className="text-sm">
                    {s.from_profile?.username} pagó {s.amount.toFixed(2)} € a {s.to_profile?.username}
                  </span>
                  {s.created_by === userId && (
                    <button
                      onClick={() => deleteSettlement.mutateAsync({ id: s.id, groupId })}
                      className="p-1.5 rounded-lg text-neutral-500 hover:text-red-400"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </Card>
            ))}
          </section>
        )}
      </motion.div>
    </PageContainer>
  )
}