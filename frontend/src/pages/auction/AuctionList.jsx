import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listAuctionsApi } from '../../apis/auctionApi';
import { getItemApi } from '../../apis/itemApi';
import ROUTES, { auctionDetailPath } from '../../constants/routes';
import { getStoredUser } from '../../utils/authStorage';
import './AuctionList.css';

const STATUS_META = {
  ACTIVE: { label: 'Đang diễn ra', className: 'badge-active' },
  PENDING: { label: 'Chờ mở', className: 'badge-pending' },
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));

const truncate = (text, maxLength = 110) => {
  if (!text) {
    return 'Sản phẩm chưa có mô tả.';
  }

  if (text.length <= maxLength) {
    return text;
  }

  return `${text.slice(0, maxLength).trim()}...`;
};

const isVisibleAuction = (auction) => {
  if (!auction) {
    return false;
  }

  if (auction.status !== 'ACTIVE' && auction.status !== 'PENDING') {
    return false;
  }

  if (!auction.endedAt) {
    return true;
  }

  return new Date(auction.endedAt) > new Date();
};

const TimeLeft = ({ endedAt, status }) => {
  const [left, setLeft] = useState('');

  useEffect(() => {
    if (status !== 'ACTIVE' || !endedAt) {
      return undefined;
    }

    const tick = () => {
      const diff = new Date(endedAt) - Date.now();

      if (diff <= 0) {
        setLeft('Đã hết giờ');
        return;
      }

      const hours = Math.floor(diff / 3600000);
      const mins = Math.floor((diff % 3600000) / 60000);
      const secs = Math.floor((diff % 60000) / 1000);
      setLeft(`${hours > 0 ? `${hours} giờ ` : ''}${mins} phút ${secs} giây`);
    };

    tick();
    const timerId = setInterval(tick, 1000);
    return () => clearInterval(timerId);
  }, [endedAt, status]);

  if (status !== 'ACTIVE') {
    return null;
  }

  return <span className="al-time-left">Còn lại: {left}</span>;
};

const AuctionList = () => {
  const user = getStoredUser();
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    let alive = true;

    const loadAuctions = async () => {
      try {
        const response = await listAuctionsApi();
        const rawAuctions = Array.isArray(response?.data) ? response.data : [];
        const activeAuctions = rawAuctions.filter(isVisibleAuction);

        const itemResponses = await Promise.allSettled(
          activeAuctions.map((auction) => getItemApi(auction.itemId))
        );

        if (!alive) {
          return;
        }

        const enriched = activeAuctions.map((auction, index) => {
          const itemResponse = itemResponses[index];
          const item = itemResponse?.status === 'fulfilled' ? itemResponse.value?.data : null;

          return {
            ...auction,
            item,
          };
        });

        setAuctions(enriched);
      } catch {
        if (!alive) {
          return;
        }

        setError('Không thể tải danh sách phiên đấu giá.');
      } finally {
        if (alive) {
          setLoading(false);
        }
      }
    };

    loadAuctions();

    return () => {
      alive = false;
    };
  }, []);

  const categories = useMemo(() => {
    const values = new Set(
      auctions
        .map((auction) => auction?.item?.category)
        .filter(Boolean)
    );

    return ['ALL', ...Array.from(values)];
  }, [auctions]);

  const filteredAuctions = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    return auctions.filter((auction) => {
      const matchesCategory =
        categoryFilter === 'ALL' || auction?.item?.category === categoryFilter;

      const itemName = String(auction?.item?.name || '').toLowerCase();
      const matchesSearch = !normalizedSearch || itemName.includes(normalizedSearch);

      return matchesCategory && matchesSearch;
    });
  }, [auctions, categoryFilter, searchTerm]);

  return (
    <div className="al-page">
      <div className="al-hero">
        <div>
          <h1 className="al-title">Phiên đấu giá</h1>
        </div>

        <div className="al-hero-actions">
          {!user && (
            <Link to={ROUTES.LOGIN} className="al-btn-primary">
              Đăng nhập để đặt giá
            </Link>
          )}
          <Link to={ROUTES.ABOUT} className="al-btn-secondary">
            Tìm hiểu thêm
          </Link>
        </div>
      </div>

      <div className="al-toolbar">
        <div className="al-search-box">
          <label className="al-filter-label" htmlFor="auction-search">
            Tìm theo tên
          </label>
          <input
            id="auction-search"
            className="al-search-input"
            type="search"
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Nhập tên sản phẩm..."
          />
        </div>

        <div className="al-filter-box">
          <span className="al-filter-label">Lọc theo danh mục</span>
          <div className="al-filter-group">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                className={`al-filter-chip${categoryFilter === category ? ' active' : ''}`}
                onClick={() => setCategoryFilter(category)}
              >
                {category === 'ALL' ? 'Tất cả' : category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading && (
        <div className="al-center">
          <span className="al-spinner" />
          <span>Đang tải...</span>
        </div>
      )}

      {error && <div className="al-error">{error}</div>}

      {!loading && !error && filteredAuctions.length === 0 && (
        <div className="al-empty">
          <span className="al-empty-icon">Không có</span>
          <p>Không có phiên đấu giá đang diễn ra phù hợp với bộ lọc hiện tại.</p>
        </div>
      )}

      {!loading && !error && filteredAuctions.length > 0 && (
        <div className="al-grid">
          {filteredAuctions.map((auction) => {
            const statusMeta = STATUS_META[auction.status] || { label: auction.status, className: '' };
            const cover = auction?.item?.imageUrls?.[0];

            return (
              <Link key={auction.id} to={auctionDetailPath(auction.id)} className="al-card">
                <div className="al-card-cover">
                  {cover ? <img src={cover} alt={auction?.item?.name || `Phiên ${auction.id}`} /> : <span>#{auction.id}</span>}
                </div>

                <div className="al-card-content">
                  <div className="al-card-header">
                    <span className="al-card-id">Phiên #{auction.id}</span>
                    <span className={`al-badge ${statusMeta.className}`}>{statusMeta.label}</span>
                  </div>

                  <div className="al-card-copy">
                    <h2>{auction?.item?.name || `Sản phẩm #${auction.itemId}`}</h2>
                    <p>{truncate(auction?.item?.description)}</p>
                  </div>

                  <div className="al-card-meta">
                    <span>Danh mục: {auction?.item?.category || 'Khác'}</span>
                    <span>Mã sản phẩm: #{auction.itemId}</span>
                  </div>

                  <div className="al-card-price-block">
                    <div>
                      <span className="al-card-label">Giá hiện tại</span>
                      <strong className="al-card-price">{formatCurrency(auction.currentPrice)}</strong>
                    </div>
                    <div>
                      <span className="al-card-label">Giá khởi điểm</span>
                      <strong className="al-card-start">{formatCurrency(auction.startingPrice)}</strong>
                    </div>
                  </div>

                  <div className="al-card-footer">
                    <TimeLeft endedAt={auction.endedAt} status={auction.status} />
                    <span className="al-card-arrow">→</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default AuctionList;
