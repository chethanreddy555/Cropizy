import { useState, useEffect } from 'react';
import {
  collection, getDocs, query, orderBy, limit, startAfter,
  doc, updateDoc, where,
} from 'firebase/firestore';
import { db } from '../firebase/adminConfig';
import DataTable from '../components/DataTable';
import Badge from '../components/Badge';

const PAGE_SIZE = 25;

export default function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [lastDoc, setLastDoc] = useState(null);
  const [hasMore, setHasMore] = useState(false);
  const [actionUserId, setActionUserId] = useState('');

  const loadUsers = async (reset = true) => {
    setLoading(true);
    try {
      let q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
      if (!reset && lastDoc) q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), startAfter(lastDoc), limit(PAGE_SIZE));
      if (roleFilter) q = query(collection(db, 'users'), where('userType', '==', roleFilter), orderBy('createdAt', 'desc'), limit(PAGE_SIZE));
      const snap = await getDocs(q);
      const data = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      setUsers(reset ? data : prev => [...prev, ...data]);
      setLastDoc(snap.docs[snap.docs.length - 1]);
      setHasMore(snap.docs.length === PAGE_SIZE);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadUsers(); }, [roleFilter]);

  const handleAction = async (userId, action) => {
    setActionUserId(userId);
    try {
      if (action === 'verify') await updateDoc(doc(db, 'users', userId), { kycVerified: true });
      if (action === 'suspend') await updateDoc(doc(db, 'users', userId), { suspended: true });
      if (action === 'unsuspend') await updateDoc(doc(db, 'users', userId), { suspended: false });
      setUsers(prev => prev.map(u =>
        u.id === userId ? {
          ...u,
          kycVerified: action === 'verify' ? true : u.kycVerified,
          suspended: action === 'suspend' ? true : action === 'unsuspend' ? false : u.suspended,
        } : u
      ));
    } catch (err) {
      alert(err.message);
    } finally {
      setActionUserId('');
    }
  };

  const filtered = users.filter(u =>
    !search || u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search) || u.id?.includes(search)
  );

  const columns = [
    { key: 'name', label: 'Name', sortable: true, render: (v, row) => (
      <div>
        <p className="font-medium text-gray-900">{v || '—'}</p>
        <p className="text-xs text-gray-400">{row.phone}</p>
      </div>
    )},
    { key: 'userType', label: 'Role', render: (v) => <Badge status={v} /> },
    { key: 'state', label: 'State', sortable: true },
    { key: 'kycVerified', label: 'KYC', render: (v) => (
      <span className={`text-xs font-semibold ${v ? 'text-green-600' : 'text-yellow-600'}`}>
        {v ? '✅ Verified' : '⏳ Pending'}
      </span>
    )},
    { key: 'suspended', label: 'Status', render: (v) => (
      <Badge status={v ? 'suspended' : 'active'} />
    )},
    { key: 'createdAt', label: 'Joined', sortable: true, render: (v) => v?.toDate?.()?.toLocaleDateString('en-IN') || '—' },
    { key: 'id', label: 'Actions', render: (id, row) => (
      <div className="flex gap-2">
        {!row.kycVerified && (
          <button
            className="text-xs bg-green-600 text-white px-2 py-1 rounded hover:opacity-80 disabled:opacity-40"
            disabled={actionUserId === id}
            onClick={() => handleAction(id, 'verify')}
          >Verify KYC</button>
        )}
        {!row.suspended ? (
          <button
            className="text-xs bg-red-100 text-red-600 px-2 py-1 rounded hover:opacity-80 disabled:opacity-40"
            disabled={actionUserId === id}
            onClick={() => handleAction(id, 'suspend')}
          >Suspend</button>
        ) : (
          <button
            className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded hover:opacity-80 disabled:opacity-40"
            disabled={actionUserId === id}
            onClick={() => handleAction(id, 'unsuspend')}
          >Unsuspend</button>
        )}
      </div>
    )},
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Users</h1>
        <span className="text-sm text-gray-500">{users.length} loaded</span>
      </div>

      {/* Filters */}
      <div className="flex gap-3 mb-4 flex-wrap">
        <input
          className="border border-gray-200 rounded-lg px-4 py-2 text-sm flex-1 min-w-[200px] focus:outline-none focus:border-primary"
          placeholder="Search by name, phone..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <select
          className="border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:border-primary"
          value={roleFilter}
          onChange={e => setRoleFilter(e.target.value)}
        >
          <option value="">All Roles</option>
          <option value="farmer">Farmer</option>
          <option value="buyer">Buyer</option>
          <option value="vendor">Vendor</option>
          <option value="transporter">Transporter</option>
          <option value="veterinarian">Veterinarian</option>
        </select>
      </div>

      <DataTable columns={columns} data={filtered} loading={loading} emptyMessage="No users found" />

      {hasMore && (
        <div className="flex justify-center mt-4">
          <button
            className="text-sm text-primary font-medium hover:underline"
            onClick={() => loadUsers(false)}
          >Load more</button>
        </div>
      )}
    </div>
  );
}
