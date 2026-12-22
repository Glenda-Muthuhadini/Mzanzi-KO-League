import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Filter,
  Gamepad2,
  Grid2X2,
  Radio,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import { useTournament } from '../hooks/useTournament';
import { useAuth } from '../hooks/useAuth';
import TournamentCard from '../components/tournament/TournamentCard';
import LoadingSpinner from '../components/ui/LoadingSpinner';
export default function Tournaments() {
  const { user } = useAuth();
  const { data, loading, error } = useTournament();
  const [query, setQuery] = useState('');
  const [activeStatus, setActiveStatus] = useState('all');
  const [sort, setSort] = useState('featured');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [availability, setAvailability] = useState('all');
  const [page, setPage] = useState(1);
  const tournaments = data ?? [];
  const tabs = [
    { id: 'all', label: 'All Tournaments', icon: Grid2X2, count: tournaments.length },
    {
      id: 'open',
      label: 'Registration Open',
      icon: Gamepad2,
      count: tournaments.filter((t) => t.status === 'Open').length,
    },
    {
      id: 'live',
      label: 'Live',
      icon: Radio,
      count: tournaments.filter((t) => t.status === 'In Progress').length,
    },
    {
      id: 'completed',
      label: 'Completed',
      icon: Trophy,
      count: tournaments.filter((t) => t.status === 'Completed').length,
    },
  ];
  const statusValues = { open: 'Open', live: 'In Progress', completed: 'Completed' };
  const filtered = tournaments
    .filter(
      (t) =>
        (activeStatus === 'all' || t.status === statusValues[activeStatus]) &&
        (availability === 'all' || t.availability === availability) &&
        t.name.toLowerCase().includes(query.toLowerCase().trim())
    )
    .sort((a, b) =>
      sort === 'name'
        ? a.name.localeCompare(b.name)
        : sort === 'prize'
        ? b.prize - a.prize
        : sort === 'fee'
        ? a.fee - b.fee
        : Number(a.edition) - Number(b.edition)
    );
  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const visible = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);
  function resetFilters() {
    setQuery('');
    setAvailability('all');
    setActiveStatus('all');
    setSort('featured');
    setPage(1);
  }

  return (
    <div className="tournaments-page">
      {user ? (
        <header className="ko-banner">
          <p className="eyebrow">EFOOTBALL LEAGUE</p>
          <h1>
            Tournaments<span className="lime">.</span>
          </h1>
        </header>
      ) : (
        <section className="tournaments-hero" aria-labelledby="tournaments-title">
          <div className="tournaments-hero-art" aria-hidden="true">
            <img
              src="/images/tournaments-hero.webp"
              alt=""
              width="1536"
              height="1024"
              fetchPriority="high"
            />
          </div>
          <div className="container tournaments-hero-inner">
            <div className="tournaments-hero-copy">
              <span className="game-label">
                <Gamepad2 size={15} aria-hidden="true" /> eFootball Tournaments
              </span>
              <h1 id="tournaments-title">Tournaments</h1>
              <p>
                Browse, compete, and make your mark in Mzanzi KO League. Show your skills, climb the
                ranks, and play for the crown.
              </p>
            </div>
          </div>
          <div className="stadium-swoosh" aria-hidden="true" />
        </section>
      )}
      <section className="container tournament-browser" aria-label="Browse tournaments">
        <div className="tournament-status-filters" role="group" aria-label="Tournament status">
          {tabs.map(({ id, label, icon: Icon, count }) => (
            <button
              key={id}
              type="button"
              className={`status-filter ${activeStatus === id ? 'is-active' : ''}`}
              aria-pressed={activeStatus === id}
              onClick={() => {
                setActiveStatus(id);
                setPage(1);
              }}
            >
              <Icon size={17} aria-hidden="true" />
              {label} ({count})
            </button>
          ))}
        </div>
        <div className="tournament-toolbar">
          <label className="tournament-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">Search tournaments</span>
            <input
              type="search"
              placeholder="Search tournaments…"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
          </label>
          <div className="tournament-toolbar-actions">
            <label className="tournament-sort">
              <span className="sr-only">Sort tournaments</span>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
              >
                <option value="featured">Sort by: Featured</option>
                <option value="name">Name: A–Z</option>
                <option value="prize">Prize: High to low</option>
                <option value="fee">Entry: Low to high</option>
              </select>
              <ChevronDown size={15} aria-hidden="true" />
            </label>
            <button
              type="button"
              className={`filter-toggle ${availability !== 'all' ? 'has-filter' : ''}`}
              aria-expanded={filtersOpen}
              aria-controls="tournament-filter-panel"
              onClick={() => setFiltersOpen(!filtersOpen)}
            >
              <Filter size={16} aria-hidden="true" /> Filter
              {availability !== 'all' && <span className="filter-count">1</span>}
            </button>
          </div>
        </div>
        {filtersOpen && (
          <div id="tournament-filter-panel" className="tournament-filter-panel">
            <label>
              Availability
              <select
                value={availability}
                onChange={(e) => {
                  setAvailability(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All tournaments</option>
                <option value="open">Accepting entries</option>
                <option value="closed">Entries unavailable</option>
              </select>
            </label>
            <button className="clear-filters" type="button" onClick={resetFilters}>
              Reset filters <X size={15} />
            </button>
          </div>
        )}

        {loading ? (
          <LoadingSpinner />
        ) : error ? (
          <p className="error" role="alert">
            {error}
          </p>
        ) : visible.length ? (
          <div className="competition-grid">
            {visible.map((t) => (
              <TournamentCard key={t.id} tournament={t} />
            ))}
          </div>
        ) : (
          <div className="empty-state tournament-empty">
            <Trophy size={33} className="lime" aria-hidden="true" />
            <h2>
              {activeStatus === 'all'
                ? 'No tournaments found'
                : `No ${tabs
                    .find((tab) => tab.id === activeStatus)
                    .label.toLowerCase()} tournaments yet`}
            </h2>
            <p>
              {tournaments.length
                ? 'Try another status or adjust your search.'
                : 'New competitions will appear here once published.'}
            </p>
            <button type="button" className="button button-secondary" onClick={resetFilters}>
              Show all tournaments
            </button>
          </div>
        )}
        {!loading && !error && (
          <div className="tournament-results-footer">
            <p role="status">
              {filtered.length
                ? `Showing ${(currentPage - 1) * pageSize + 1}–${Math.min(
                    currentPage * pageSize,
                    filtered.length
                  )} of ${filtered.length} tournaments`
                : 'Showing 0 tournaments'}
            </p>
            <nav className="tournament-pagination" aria-label="Tournament pages">
              <button
                type="button"
                aria-label="Previous page"
                disabled={currentPage === 1}
                onClick={() => setPage(currentPage - 1)}
              >
                <ArrowLeft size={15} />
              </button>
              <span aria-current="page">{currentPage}</span>
              <button
                type="button"
                aria-label="Next page"
                disabled={currentPage === totalPages}
                onClick={() => setPage(currentPage + 1)}
              >
                <ArrowRight size={15} />
              </button>
            </nav>
          </div>
        )}
      </section>
    </div>
  );
}
