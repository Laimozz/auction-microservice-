import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listMyAuctionsApi } from '../../apis/auctionApi';
import { getMyItemsApi } from '../../apis/itemApi';
import { listMySelectionsApi } from '../../apis/selectionApi';
import ROUTES, { auctionDetailPath } from '../../constants/routes';
import './MyAuctions.css';

const STATUS_META = {
  ACTIVE: { label: 'Đang diễn ra', className: 'app-tag-primary' },
  ENDED: { label: 'Đã kết thúc', className: 'app-tag-neutral' },
  NO_BIDDER: { label: 'Không có người đấu giá', className: 'app-tag-danger' },
  SELECTING: { label: 'Đang chọn winner', className: 'app-tag-accent' },
  WINNER_VIEWED: { label: 'Đã lấy thông tin winner', className: 'app-tag-primary' },
  CONTACTED: { label: 'Đã liên hệ', className: 'auction-owner-status auction-owner-status-contacted' },
  COMPLETED: { label: 'Hoàn thành', className: 'auction-owner-status auction-owner-status-completed' },
  CANCELLED: { label: 'Hủy giao dịch', className: 'auction-owner-status auction-owner-status-cancelled' },
  PENDING: { label: 'Chờ mở', className: 'app-tag-neutral' },
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));

const formatDateTime = (value) => {
  if (!value) {
    return '--';
  }

  return new Date(value).toLocaleString('vi-VN');
};

const getTimeLeft = (endedAt) => {
  if (!endedAt) {
    return '';
  }

  const diff = new Date(endedAt) - Date.now();
  if (diff <= 0) {
    return 'Đã hết giờ';
  }

  const hours = Math.floor(diff / 3600000);
  const minutes = Math.floor((diff % 3600000) / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);

  return `${hours > 0 ? `${hours} giờ ` : ''}${minutes} phút ${seconds} giây`;
};

const deriveStatus = (auction, selection) => {
  const ended = Boolean(auction?.endedAt && new Date(auction.endedAt) <= new Date());

  if (selection?.status === 'CONTACTED') {
    return STATUS_META.CONTACTED;
  }

  if (selection?.status === 'COMPLETED') {
    return STATUS_META.COMPLETED;
  }

  if (selection?.status === 'CANCELLED') {
    return STATUS_META.CANCELLED;
  }

  if (selection?.status === 'PENDING') {
    return STATUS_META.WINNER_VIEWED;
  }

  if (auction?.status === 'ACTIVE' && !ended) {
    return STATUS_META.ACTIVE;
  }

  if ((auction?.status === 'ENDED' || ended) && !auction?.highestBidderId) {
    return STATUS_META.NO_BIDDER;
  }

  if ((auction?.status === 'ENDED' || ended) && auction?.highestBidderId && !selection) {
    return STATUS_META.SELECTING;
  }

  if (auction?.status === 'SELECTING') {
    return STATUS_META.SELECTING;
  }

  if (auction?.status === 'ENDED' || ended) {
    return STATUS_META.ENDED;
  }

  return STATUS_META.PENDING;
};

const sortByCreatedDesc = (items) =>
  [...items].sort((left, right) => new Date(right?.createdAt || 0) - new Date(left?.createdAt || 0));

const MyAuctions = () => {
  const [auctions, setAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    Promise.allSettled([
      listMyAuctionsApi(),
      getMyItemsApi(),
      listMySelectionsApi(),
    ])
      .then(([auctionsResult, itemsResult, selectionsResult]) => {
        if (!mounted) {
          return;
        }

        const rawAuctions = auctionsResult.status === 'fulfilled' && Array.isArray(auctionsResult.value?.data)
          ? auctionsResult.value.data
          : [];
        const rawItems = itemsResult.status === 'fulfilled' && Array.isArray(itemsResult.value?.data)
          ? itemsResult.value.data
          : [];
        const rawSelections = selectionsResult.status === 'fulfilled' && Array.isArray(selectionsResult.value?.data)
          ? selectionsResult.value.data
          : [];

        const itemsMap = new Map(rawItems.map((item) => [String(item.id), item]));
        const selectionMap = new Map(rawSelections.map((selection) => [String(selection.auctionId), selection]));

        const enrichedAuctions = rawAuctions.map((auction) => {
          const item = itemsMap.get(String(auction.itemId)) || null;
          const selection = selectionMap.get(String(auction.id)) || null;

          return {
            ...auction,
            item,
            selection,
            derivedStatus: deriveStatus(auction, selection),
          };
        });

        setAuctions(sortByCreatedDesc(enrichedAuctions));
      })
      .catch(() => {
        if (mounted) {
          setError('Không thể tải danh sách phiên đấu giá của bạn.');
        }
      })
      .finally(() => {
        if (mounted) {
          setLoading(false);
        }
      });

    return () => {
      mounted = false;
    };
  }, []);

  const summary = useMemo(() => {
    return {
      total: auctions.length,
      active: auctions.filter((auction) => auction.derivedStatus?.label === STATUS_META.ACTIVE.label).length,
    };
  }, [auctions]);

  return (
    <div className="app-page auction-owner-page">
      <section className="app-hero">
        <div className="app-hero-copy">
          <span className="app-eyebrow">Quản lý seller</span>
          <h1>Phiên của tôi</h1>
          <p>
            Theo dõi toàn bộ phiên đấu giá bạn đã mở, biết nhanh phiên nào đang diễn ra, đã kết thúc,
            chưa có người đấu giá hay đã lấy thông tin winner.
          </p>
        </div>

        <div className="app-actions">
          <Link to={ROUTES.MY_ITEMS} className="app-btn-secondary">
            Xem sản phẩm của tôi
          </Link>
        </div>
      </section>

      <section className="auction-owner-summary">
        <div className="auction-owner-summary-card">
          <span>Tổng số phiên</span>
          <strong>{summary.total}</strong>
        </div>
        <div className="auction-owner-summary-card">
          <span>Đang diễn ra</span>
          <strong>{summary.active}</strong>
        </div>
      </section>

      <section className="app-panel">
        <div className="app-panel-head">
          <div>
            <h2>Danh sách phiên đấu giá</h2>
          </div>
        </div>

        {loading && <div className="app-loading">Đang tải phiên đấu giá...</div>}
        {error && <div className="app-error">{error}</div>}
        {!loading && !error && auctions.length === 0 && (
          <div className="app-empty">Bạn chưa có phiên đấu giá nào.</div>
        )}

        {!loading && !error && auctions.length > 0 && (
          <div className="auction-owner-grid">
            {auctions.map((auction) => {
              const itemName = auction?.item?.name || `Sản phẩm #${auction.itemId}`;
              const isActive = auction?.derivedStatus?.label === STATUS_META.ACTIVE.label;
              const timeLeft = isActive ? getTimeLeft(auction.endedAt) : '';

              return (
                <article key={auction.id} className="auction-owner-card">
                  <div className="auction-owner-head">
                    <div className="auction-owner-topline">
                      <span className="auction-owner-eyebrow">Phiên #{auction.id}</span>
                      <span className={`app-tag ${auction.derivedStatus.className}`}>{auction.derivedStatus.label}</span>
                    </div>
                    <h3>{itemName}</h3>
                  </div>

                  <div className="auction-owner-meta">
                    <div className="auction-owner-meta-row">
                      <span>Giá hiện tại</span>
                      <strong className="auction-owner-current-price">{formatCurrency(auction.currentPrice)}</strong>
                    </div>
                    <div className="auction-owner-meta-row">
                      <span>Giá khởi điểm</span>
                      <strong>{formatCurrency(auction.startingPrice)}</strong>
                    </div>
                    <div className="auction-owner-meta-row">
                      <span>Bắt đầu</span>
                      <strong>{formatDateTime(auction.createdAt)}</strong>
                    </div>
                    <div className="auction-owner-meta-row">
                      <span>Kết thúc</span>
                      <strong>{formatDateTime(auction.endedAt)}</strong>
                    </div>
                    {isActive && (
                      <div className="auction-owner-meta-row">
                        <span>Thời gian còn lại</span>
                        <strong className="auction-owner-time-left">{timeLeft}</strong>
                      </div>
                    )}
                  </div>

                  <div className="auction-owner-actions">
                    <Link to={auctionDetailPath(auction.id)} className="app-btn-secondary">
                      Xem chi tiết phiên
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default MyAuctions;
