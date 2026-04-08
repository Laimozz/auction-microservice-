import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listAuctionsApi } from '../../apis/auctionApi';
import { getMyBidParticipationsApi } from '../../apis/bidApi';
import { getItemApi } from '../../apis/itemApi';
import { getSelectionByAuctionApi } from '../../apis/selectionApi';
import ROUTES, { auctionDetailPath } from '../../constants/routes';
import { getStoredUser } from '../../utils/authStorage';
import './MyBidHistory.css';

const STATUS_META = {
  WINNER: { label: 'Winner', className: 'app-tag-primary' },
  LOSER: { label: 'Loser', className: 'app-tag-danger' },
  LEADING: { label: 'Bạn đang dẫn đầu', className: 'app-tag-primary' },
  ACTIVE: { label: 'Đang diễn ra', className: 'app-tag-accent' },
  SELECTING: { label: 'Đang chọn winner', className: 'app-tag-primary' },
  ENDED: { label: 'Đã kết thúc', className: 'app-tag-neutral' },
  PENDING: { label: 'Chờ mở', className: 'app-tag-neutral' },
  MISSING: { label: 'Không tìm thấy phiên', className: 'app-tag-danger' },
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));

const formatDateTime = (value) => {
  if (!value) {
    return '--';
  }

  return new Date(value).toLocaleString('vi-VN');
};

const deriveStatus = (auction, selection, currentUserId) => {
  if (!auction) {
    return STATUS_META.MISSING;
  }

  if (selection && String(selection?.winnerId) === String(currentUserId)) {
    return STATUS_META.WINNER;
  }

  if (selection && selection?.winnerId != null && String(selection?.winnerId) !== String(currentUserId)) {
    return STATUS_META.LOSER;
  }

  const ended = Boolean(auction?.endedAt && new Date(auction.endedAt) <= new Date());

  if (auction?.status === 'ACTIVE' && !ended && String(auction?.highestBidderId) === String(currentUserId)) {
    return STATUS_META.LEADING;
  }

  if (auction?.status === 'ACTIVE' && !ended) {
    return STATUS_META.ACTIVE;
  }

  if (auction?.status === 'SELECTING') {
    return STATUS_META.SELECTING;
  }

  if (auction?.status === 'ENDED' || ended) {
    return STATUS_META.ENDED;
  }

  return STATUS_META.PENDING;
};

const sortByLastBidDesc = (items) =>
  [...items].sort((left, right) => new Date(right?.lastBidAt || 0) - new Date(left?.lastBidAt || 0));

const MyBidHistory = () => {
  const user = getStoredUser();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let mounted = true;

    const loadData = async () => {
      setLoading(true);
      setError('');

      try {
        const [participationsResponse, auctionsResponse] = await Promise.all([
          getMyBidParticipationsApi(),
          listAuctionsApi(),
        ]);

        const participations = Array.isArray(participationsResponse?.data) ? participationsResponse.data : [];
        const auctions = Array.isArray(auctionsResponse?.data) ? auctionsResponse.data : [];
        const auctionMap = new Map(auctions.map((auction) => [String(auction.id), auction]));

        const auctionIds = participations.map((participation) => participation.auctionId).filter(Boolean);
        const selectionResults = await Promise.allSettled(
          auctionIds.map((auctionId) => getSelectionByAuctionApi(auctionId))
        );
        const selectionMap = new Map();

        selectionResults.forEach((result, index) => {
          const auctionId = auctionIds[index];
          if (result.status === 'fulfilled') {
            selectionMap.set(String(auctionId), result.value?.data || null);
          } else {
            selectionMap.set(String(auctionId), null);
          }
        });

        const itemIds = [
          ...new Set(
            participations
              .map((participation) => auctionMap.get(String(participation.auctionId))?.itemId)
              .filter(Boolean)
          ),
        ];

        const itemResults = await Promise.allSettled(itemIds.map((itemId) => getItemApi(itemId)));
        const itemMap = new Map();

        itemResults.forEach((result, index) => {
          if (result.status === 'fulfilled') {
            itemMap.set(String(itemIds[index]), result.value?.data || null);
          }
        });

        const nextEntries = participations.map((participation) => {
          const auction = auctionMap.get(String(participation.auctionId)) || null;
          const selection = selectionMap.get(String(participation.auctionId)) || null;
          const item = auction?.itemId ? itemMap.get(String(auction.itemId)) || null : null;

          return {
            ...participation,
            auction,
            selection,
            item,
            statusMeta: deriveStatus(auction, selection, user?.id),
          };
        });

        if (mounted) {
          setEntries(sortByLastBidDesc(nextEntries));
        }
      } catch {
        if (mounted) {
          setError('Không thể tải lịch sử bid của bạn.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadData();

    return () => {
      mounted = false;
    };
  }, [user?.id]);

  const summary = useMemo(
    () => ({
      total: entries.length,
      active: entries.filter(
        (entry) =>
          entry.statusMeta?.label === STATUS_META.ACTIVE.label ||
          entry.statusMeta?.label === STATUS_META.LEADING.label
      ).length,
      leading: entries.filter((entry) => entry.statusMeta?.label === STATUS_META.LEADING.label).length,
    }),
    [entries]
  );

  return (
    <div className="app-page bid-history-page">
      <section className="app-hero">
        <div className="app-hero-copy">
          <span className="app-eyebrow">Người mua</span>
          <h1>Lịch sử bid của tôi</h1>
          <p>Theo dõi các phiên bạn đã từng tham gia, lần bid gần nhất, số lượt bid và trạng thái phiên hiện tại.</p>
        </div>

        <div className="app-actions">
          <Link to={ROUTES.AUCTIONS} className="app-btn-secondary">
            Xem danh sách phiên
          </Link>
        </div>
      </section>

      <section className="bid-history-summary">
        <div className="bid-history-summary-card">
          <span>Tổng số phiên đã bid</span>
          <strong>{summary.total}</strong>
        </div>
        <div className="bid-history-summary-card">
          <span>Phiên còn hoạt động</span>
          <strong>{summary.active}</strong>
        </div>
        <div className="bid-history-summary-card">
          <span>Đang dẫn đầu</span>
          <strong>{summary.leading}</strong>
        </div>
      </section>

      <section className="app-panel">
        <div className="app-panel-head">
          <div>
            <h2>Các phiên đã tham gia</h2>
          </div>
        </div>

        {loading && <div className="app-loading">Đang tải lịch sử bid...</div>}
        {error && <div className="app-error">{error}</div>}
        {!loading && !error && entries.length === 0 && (
          <div className="app-empty">Bạn chưa tham gia bid ở phiên nào.</div>
        )}

        {!loading && !error && entries.length > 0 && (
          <div className="bid-history-grid">
            {entries.map((entry) => {
              const auction = entry.auction;
              const item = entry.item;

              return (
                <article key={entry.auctionId} className="bid-history-card">
                  <div className="bid-history-head">
                    <div className="bid-history-topline">
                      <span className="bid-history-eyebrow">Phiên #{entry.auctionId}</span>
                      <span className={`app-tag ${entry.statusMeta.className}`}>{entry.statusMeta.label}</span>
                    </div>
                    <h3>{item?.name || `Sản phẩm #${auction?.itemId || entry.auctionId}`}</h3>
                  </div>

                  <div className="bid-history-meta">
                    <div className="bid-history-meta-row">
                      <span>Lần bid gần nhất của tôi</span>
                      <strong className="bid-history-highlight">{formatCurrency(entry.lastBidAmount)}</strong>
                    </div>
                    <div className="bid-history-meta-row">
                      <span>Số lượt bid</span>
                      <strong>{entry.bidCount || 0}</strong>
                    </div>
                    <div className="bid-history-meta-row">
                      <span>Giá hiện tại</span>
                      <strong>{formatCurrency(auction?.currentPrice)}</strong>
                    </div>
                    <div className="bid-history-meta-row">
                      <span>Lần bid cuối</span>
                      <strong>{formatDateTime(entry.lastBidAt)}</strong>
                    </div>
                  </div>

                  <div className="bid-history-actions">
                    <Link to={auctionDetailPath(entry.auctionId)} className="app-btn-secondary">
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

export default MyBidHistory;
