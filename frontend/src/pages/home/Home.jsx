import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { listAuctionsApi } from '../../apis/auctionApi';
import { getBidHistoryApi } from '../../apis/bidApi';
import { getItemApi } from '../../apis/itemApi';
import { ROLES } from '../../constants/authConstants';
import ROUTES, { auctionDetailPath } from '../../constants/routes';
import { getStoredUser } from '../../utils/authStorage';
import './Home.css';

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));

const formatDateTime = (value) => {
  if (!value) return '--';
  return new Date(value).toLocaleString('vi-VN');
};

const isOngoingAuction = (auction) => {
  if (!auction) {
    return false;
  }

  const endedAt = auction?.endedAt ? new Date(auction.endedAt).getTime() : null;
  const notEndedByTime = endedAt == null || endedAt > Date.now();
  const activeStatuses = ['ACTIVE', 'PENDING'];

  return activeStatuses.includes(auction.status) && notEndedByTime;
};

const Home = () => {
  const [featuredAuctions, setFeaturedAuctions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const user = getStoredUser();
  const isAdmin = user?.role === ROLES.ADMIN;

  useEffect(() => {
    let mounted = true;

    const loadFeaturedAuctions = async () => {
      setLoading(true);
      setError('');

      try {
        const auctionsResponse = await listAuctionsApi();
        const auctions = Array.isArray(auctionsResponse?.data) ? auctionsResponse.data : [];
        const ongoingAuctions = auctions.filter(isOngoingAuction);

        const enrichedAuctions = await Promise.all(
          ongoingAuctions.map(async (auction) => {
            try {
              const [itemResponse, bidHistoryResponse] = await Promise.all([
                getItemApi(auction.itemId),
                getBidHistoryApi(auction.id),
              ]);

              const item = itemResponse?.data || null;
              const bidHistory = Array.isArray(bidHistoryResponse?.data) ? bidHistoryResponse.data : [];

              return {
                ...auction,
                itemName: item?.name || `Sản phẩm #${auction.itemId || '--'}`,
                bidCount: bidHistory.length,
              };
            } catch {
              return {
                ...auction,
                itemName: `Sản phẩm #${auction.itemId || '--'}`,
                bidCount: 0,
              };
            }
          })
        );

        const nextFeatured = enrichedAuctions
          .sort((left, right) => {
            if (right.bidCount !== left.bidCount) {
              return right.bidCount - left.bidCount;
            }

            return Number(right.currentPrice || 0) - Number(left.currentPrice || 0);
          })
          .slice(0, 3);

        if (mounted) {
          setFeaturedAuctions(nextFeatured);
        }
      } catch {
        if (mounted) {
          setError('Không thể tải danh sách phiên đấu giá nổi bật.');
          setFeaturedAuctions([]);
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    loadFeaturedAuctions();

    return () => {
      mounted = false;
    };
  }, []);

  const flowSteps = useMemo(
    () => [
      'Người bán đăng sản phẩm và gửi admin duyệt',
      'Admin duyệt xong thì người bán mới mở được phiên đấu giá',
      'Người mua vào trả giá và seller xác nhận winner sau khi hết giờ',
    ],
    []
  );

  return (
    <div className="app-page-wide home-page">
      <section className="app-hero home-hero">
        <div className="app-hero-copy home-hero-copy">
          <h1>Quy trình đấu giá minh bạch và liền mạch</h1>
          <p>
            Gavel cung cấp giải pháp toàn diện từ khâu đăng tải sản phẩm, kiểm duyệt chặt chẽ đến khi mở phiên đấu giá và xác định người chiến thắng. Sau khi phiên đấu giá kết thúc, người bán có thể dễ dàng xác nhận để nhận thông tin liên hệ của người mua một cách bảo mật và nhanh chóng.
          </p>

          {!isAdmin && (
            <div className="app-actions">
              <Link to={ROUTES.ADD_ITEM} className="app-btn-primary">
                Thêm sản phẩm
              </Link>
              <Link to={ROUTES.AUCTIONS} className="app-btn-secondary">
                Xem phiên đấu giá
              </Link>
            </div>
          )}
        </div>

        <div className="home-flow-card">
          <div className="home-flow-badge">Luồng chính</div>
          <ol className="home-flow-list">
            {flowSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </section>

      <section className="app-panel">
        <div className="app-panel-head">
          <div>
            <h2>Phiên đấu giá nổi bật</h2>
          </div>
          <Link to={ROUTES.AUCTIONS} className="app-btn-ghost">
            Xem tất cả
          </Link>
        </div>

        {loading && <div className="app-loading">Đang tải phiên đấu giá nổi bật...</div>}
        {error && !loading && <div className="app-error">{error}</div>}
        {!loading && !error && featuredAuctions.length === 0 && (
          <div className="app-empty">Hiện chưa có phiên đấu giá nổi bật đang diễn ra.</div>
        )}

        {!loading && !error && featuredAuctions.length > 0 && (
          <div className="home-auction-grid">
            {featuredAuctions.map((auction) => (
              <article key={auction.id} className="home-auction-card">
                <div className="home-auction-card-top">
                  <span className="home-auction-badge">Phiên #{auction.id}</span>
                  <span className="home-auction-bid-count">{auction.bidCount} lượt bid</span>
                </div>

                <h3>{auction.itemName}</h3>

                <div className="home-auction-meta">
                  <span>Giá hiện tại: {formatCurrency(auction.currentPrice)}</span>
                  <span>Kết thúc: {formatDateTime(auction.endedAt)}</span>
                </div>

                <Link to={auctionDetailPath(auction.id)} className="app-btn-secondary">
                  Xem chi tiết
                </Link>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Home;
