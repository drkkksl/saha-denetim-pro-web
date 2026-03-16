"use client"

import { useState, useEffect } from "react"
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore"
import { getAuth, onAuthStateChanged } from "firebase/auth"
import { db } from "@/lib/firebase"
import app from "@/lib/firebase"

const ROLE_OPTIONS = [
  { value: "admin", label: "Yönetici" },
  { value: "inspector", label: "Baş Denetçi" },
  { value: "auditor", label: "Denetçi" },
  { value: "observer", label: "Gözlemci" },
]

const ROLE_BADGES: Record<string, { label: string; bg: string; text: string }> = {
  admin:     { label: "Yönetici",     bg: "bg-purple-100", text: "text-purple-700" },
  inspector: { label: "Baş Denetçi", bg: "bg-blue-100",   text: "text-blue-700"   },
  auditor:   { label: "Denetçi",     bg: "bg-green-100",  text: "text-green-700"  },
  observer:  { label: "Gözlemci",    bg: "bg-slate-100",  text: "text-slate-600"  },
}

interface UserRecord {
  uid: string
  email: string
  name?: string
  fullName?: string
  unit?: string
  department?: string
  role?: string
  createdAt?: { seconds: number }
  lastLogin?: { seconds: number }
}

export default function PersonelPage() {
  const [users, setUsers] = useState<UserRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [currentRole, setCurrentRole] = useState<string | null>(null)
  const [authChecked, setAuthChecked] = useState(false)
  const [updating, setUpdating] = useState<string | null>(null)

  // Check current user role
  useEffect(() => {
    const auth = getAuth(app)
    const unsubAuth = onAuthStateChanged(auth, (user) => {
      if (!user) {
        setCurrentRole(null)
        setAuthChecked(true)
        return
      }
      const unsubUser = onSnapshot(doc(db, "users", user.uid), (snap) => {
        const role = snap.data()?.role as string | undefined
        setCurrentRole(role ?? null)
        setAuthChecked(true)
      })
      return () => unsubUser()
    })
    return () => unsubAuth()
  }, [])

  // Load users if admin
  useEffect(() => {
    if (!authChecked || currentRole !== "admin") return
    const unsubscribe = onSnapshot(collection(db, "users"), (snapshot) => {
      const data = snapshot.docs.map((d) => ({
        uid: d.id,
        ...(d.data() as Omit<UserRecord, "uid">),
      }))
      setUsers(data)
      setLoading(false)
    })
    return () => unsubscribe()
  }, [authChecked, currentRole])

  const handleRoleChange = async (uid: string, newRole: string) => {
    setUpdating(uid)
    try {
      await updateDoc(doc(db, "users", uid), { role: newRole })
    } catch (e) {
      console.error("Rol güncellenemedi:", e)
    } finally {
      setUpdating(null)
    }
  }

  const formatDate = (ts?: { seconds: number }) => {
    if (!ts) return "—"
    return new Date(ts.seconds * 1000).toLocaleDateString("tr-TR")
  }

  if (!authChecked) {
    return (
      <div className="p-6 flex items-center justify-center min-h-[300px]">
        <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin" />
      </div>
    )
  }

  if (currentRole !== "admin") {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-xl font-bold text-slate-800">Personel Listesi</h1>
          <p className="text-sm text-slate-500 mt-0.5">ISG sorumluları ve denetçiler</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-12 text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-2xl">🔒</span>
          </div>
          <p className="text-slate-700 font-semibold text-lg">Bu sayfaya erişim yetkiniz yok</p>
          <p className="text-slate-400 text-sm mt-2 max-w-sm mx-auto">
            Personel yönetimi yalnızca Yönetici rolündeki kullanıcılara açıktır.
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-xl font-bold text-slate-800">Personel Listesi</h1>
        <p className="text-sm text-slate-500 mt-0.5">
          {loading ? "Yükleniyor..." : `${users.length} kullanıcı`} — Rol değişiklikleri anında kaydedilir
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
        {loading ? (
          <div className="p-12 text-center">
            <div className="w-6 h-6 border-2 border-slate-300 border-t-slate-600 rounded-full animate-spin mx-auto" />
          </div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-sm">Kullanıcı bulunamadı.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    E-posta
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    İsim
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Birim
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Mevcut Rol
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Rol Değiştir
                  </th>
                  <th className="text-left px-5 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Kayıt Tarihi
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {users.map((user) => {
                  const role = user.role ?? "auditor"
                  const badge = ROLE_BADGES[role] ?? ROLE_BADGES.auditor
                  const displayName = user.fullName ?? user.name ?? "—"
                  const displayUnit = user.unit ?? user.department ?? "—"

                  return (
                    <tr key={user.uid} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-3.5 text-slate-700 font-medium">
                        {user.email || "—"}
                      </td>
                      <td className="px-5 py-3.5 text-slate-600">{displayName}</td>
                      <td className="px-5 py-3.5 text-slate-500">{displayUnit}</td>
                      <td className="px-5 py-3.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.bg} ${badge.text}`}
                        >
                          {badge.label}
                        </span>
                      </td>
                      <td className="px-5 py-3.5">
                        <select
                          value={role}
                          disabled={updating === user.uid}
                          onChange={(e) => handleRoleChange(user.uid, e.target.value)}
                          className="text-xs border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-slate-300 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {ROLE_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                        {updating === user.uid && (
                          <span className="ml-2 text-xs text-slate-400">Kaydediliyor...</span>
                        )}
                      </td>
                      <td className="px-5 py-3.5 text-slate-400 text-xs">
                        {formatDate(user.createdAt)}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
