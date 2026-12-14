import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { Search, ChevronLeft, ChevronRight, Filter, ExternalLink, Clock } from 'lucide-react';
import {
  PageHeader,
  GlassCard,
  FilterPanel,
  RiskBadge,
  DataTable,
  LoadingState,
  ErrorState,
  EmptyState,
} from '../components/ui';

export default function HistoryPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({
    totalItems: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 15,
    hasNextPage: false,
    hasPrevPage: false,
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('ALL');
  const [filterRisk, setFilterRisk] = useState('ALL');

  const fetchHistory = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const params = {
        page,
        limit: pagination.limit,
      };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (filterType !== 'ALL') params.type = filterType;
      if (filterRisk !== 'ALL') params.risk = filterRisk;

      const res = await api.get('/history', { params });
      if (res.data?.success) {
        setItems(res.data.data.items || []);
        setPagination(res.data.data.pagination);
      }
    } catch (err) {
      setError(err.message || 'Failed to load audit history records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchHistory(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchQuery, filterType, filterRisk]);

  const handlePageChange = (newPage) => {
    if (newPage >= 1 && newPage <= pagination.totalPages) {
      fetchHistory(newPage);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-8">
      <PageHeader
        eyebrow="Forensic Archive"
        icon={Clock}
        title="Audit Trail & Analysis History"
        description="Historical log of all digital trust evaluations, file forensics, domain security scans, and NLP assessments."
      />

      <FilterPanel>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E] w-4 h-4 stroke-[1.75]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search target entity, insights..."
              className="w-full pl-10 pr-4 py-2.5 tg-input text-xs font-mono"
            />
          </div>

          <div className="flex flex-wrap gap-2 text-xs">
            {['ALL', 'DOCUMENT', 'IMAGE', 'WEBSITE', 'TEXT'].map((type) => (
              <button
                type="button"
                key={type}
                onClick={() => setFilterType(type)}
                className={`px-3.5 py-2 rounded-xl font-semibold transition-colors cursor-pointer ${
                  filterType === type
                    ? 'bg-[#17151D] text-white shadow-xs'
                    : 'bg-[#F8F5FB] text-[#5C5470] hover:text-[#17151D] border border-[#DED9E3]'
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#DED9E3] text-xs">
          <Filter className="w-3.5 h-3.5 text-[#C77C9B]" />
          <span className="text-[#77727E] font-medium">Risk Filter:</span>
          {['ALL', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((r) => (
            <button
              type="button"
              key={r}
              onClick={() => setFilterRisk(r)}
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold transition-colors cursor-pointer ${
                filterRisk === r
                  ? 'bg-[#C77C9B] text-white'
                  : 'text-[#5C5470] hover:text-[#17151D] hover:bg-[#F0EAF4]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </FilterPanel>

      {loading ? (
        <LoadingState message="Querying MongoDB history index..." />
      ) : error ? (
        <ErrorState title="History Load Error" message={error} onRetry={() => fetchHistory(1)} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={Clock}
          title="No audit history records found"
          description="Try clearing your search query or modality filters."
        />
      ) : (
        <GlassCard className="space-y-4">
          <DataTable
            columns={[
              { label: 'Analysis ID' },
              { label: 'Target Entity' },
              { label: 'Type' },
              { label: 'Trust Score' },
              { label: 'Risk Level' },
              { label: 'Timestamp' },
            ]}
          >
            {items.map((item) => (
              <tr
                key={item._id}
                onClick={() => navigate(`/dashboard/analysis/${item._id}`)}
                className="hover:bg-[#F8F5FB] transition-colors cursor-pointer group font-mono"
              >
                <td className="px-4 py-3 text-[#C77C9B] font-semibold group-hover:underline flex items-center space-x-1.5">
                  <span>#...{item._id.substring(item._id.length - 6)}</span>
                  <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                </td>
                <td className="px-4 py-3 text-[#17151D] font-sans font-medium truncate max-w-xs">
                  {item.targetEntity}
                </td>
                <td className="px-4 py-3 text-[#77727E] capitalize font-sans">{item.entityType}</td>
                <td className="px-4 py-3 font-bold text-[#17151D]">{item.trustScore}%</td>
                <td className="px-4 py-3">
                  <RiskBadge level={item.riskCategory} />
                </td>
                <td className="px-4 py-3 text-[#77727E] whitespace-nowrap">
                  {new Date(item.createdAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </DataTable>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-[#DED9E3] text-xs">
            <span className="text-[#77727E]">
              Showing page <strong className="text-[#17151D]">{pagination.currentPage}</strong> of{' '}
              <strong className="text-[#17151D]">{pagination.totalPages}</strong> ({pagination.totalItems} total records)
            </span>

            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => handlePageChange(pagination.currentPage - 1)}
                disabled={!pagination.hasPrevPage}
                className="p-2 rounded-xl bg-white border border-[#DED9E3] text-[#17151D] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F0EAF4] cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handlePageChange(pagination.currentPage + 1)}
                disabled={!pagination.hasNextPage}
                className="p-2 rounded-xl bg-white border border-[#DED9E3] text-[#17151D] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#F0EAF4] cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </GlassCard>
      )}
    </div>
  );
}
