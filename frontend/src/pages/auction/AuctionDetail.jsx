import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { endAuctionApi, getAuctionApi } from '../../apis/auctionApi';
import { getBidHistoryApi, placeBidApi } from '../../apis/bidApi';
import { getItemApi } from '../../apis/itemApi';
import {
  confirmAuctionWinnerApi,
  getSelectionByAuctionApi,
  getWinnerContactApi,
  updateSelectionStatusApi,
} from '../../apis/selectionApi';
import { getMyProfileApi } from '../../apis/userApi';
import useBidSocket from '../../hooks/useBidSocket';
import ROUTES from '../../constants/routes';
import { getStoredUser } from '../../utils/authStorage';
import { formatNumberInput, normalizeDigits } from '../../utils/numberInput';
import './AuctionDetail.css';

const STATUS_LABELS = {
  ACTIVE: 'Đang diễn ra',
  ENDED: 'Đã kết thúc',
  SELECTING: 'Đang chọn winner',
  PENDING: 'Chờ mở',
};

const SELECTION_STATUS_LABELS = {
  PENDING: 'Đã lấy thông tin winner',
  CONTACTED: 'Đã liên hệ',
  COMPLETED: 'Hoàn thành',
  CANCELLED: 'Hủy giao dịch',
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));

const timeAgo = (iso) => {
  const diff = Date.now() - new Date(iso);
  if (diff < 60000) return `${Math.floor(diff / 1000)} giây trước`;
  if (diff < 3600000) return `${Math.floor(diff / 60000)} phút trước`;
  return new Date(iso).toLocaleTimeString('vi-VN');
};

const TimeLeft = ({ endedAt }) => {
  const [left, setLeft] = useState('');

  useEffect(() => {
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
  }, [endedAt]);

  return <span>{left}</span>;
};

const toSafeNumber = (value, fallback = 0) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const AuctionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const feedRef = useRef(null);
  const user = getStoredUser();

  const [auction, setAuction] = useState(null);
  const [item, setItem] = useState(null);
  const [history, setHistory] = useState([]);
  const [selection, setSelection] = useState(null);
  const [winnerContact, setWinnerContact] = useState(null);
  const [loadingAuction, setLoadingAuction] = useState(true);
  const [pageError, setPageError] = useState('');
  const [amount, setAmount] = useState('');
  const [bidLoading, setBidLoading] = useState(false);
  const [bidError, setBidError] = useState('');
  const [bidSuccess, setBidSuccess] = useState('');
  const [sellerLoading, setSellerLoading] = useState(false);
  const [sellerError, setSellerError] = useState('');
  const [sellerNotice, setSellerNotice] = useState('');
  const [newBidFlash, setNewBidFlash] = useState(false);
  const [contactReady, setContactReady] = useState(null);

  const currentUserId = user?.id ?? null;

  const loadWinnerContact = useCallback(async (selectionId) => {
    const response = await getWinnerContactApi(selectionId);
    setWinnerContact(response?.data || null);
    return response?.data || null;
  }, []);

  const loadData = useCallback(async () => {
    setLoadingAuction(true);
    setPageError('');

    try {
      const [auctionResponse, historyResponse] = await Promise.all([
        getAuctionApi(id),
        getBidHistoryApi(id),
      ]);

      const auctionData = auctionResponse?.data || null;
      setAuction(auctionData);
      setHistory(Array.isArray(historyResponse?.data) ? historyResponse.data : []);

      if (auctionData?.itemId) {
        try {
          const itemResponse = await getItemApi(auctionData.itemId);
          setItem(itemResponse?.data || null);
        } catch {
          setItem(null);
        }
      }

      try {
        const selectionResponse = await getSelectionByAuctionApi(id);
        const selectionData = selectionResponse?.data || null;
        setSelection(selectionData);

        if (selectionData && currentUserId && currentUserId === auctionData?.sellerId) {
          try {
            await loadWinnerContact(selectionData.id);
          } catch {
            setWinnerContact(null);
          }
        } else {
          setWinnerContact(null);
        }
      } catch {
        setSelection(null);
        setWinnerContact(null);
      }
    } catch {
      setPageError('Không thể tải chi tiết phiên đấu giá.');
    } finally {
      setLoadingAuction(false);
    }
  }, [currentUserId, id, loadWinnerContact]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    if (!user) {
      setContactReady(null);
      return;
    }

    let alive = true;

    getMyProfileApi()
      .then((response) => {
        if (!alive) {
          return;
        }

        const profile = response?.data || {};
        setContactReady(Boolean(profile?.email && profile?.phone));
      })
      .catch(() => {
        if (alive) {
          setContactReady(null);
        }
      });

    return () => {
      alive = false;
    };
  }, [user]);

  const handleNewBid = useCallback((bid) => {
    setHistory((prev) => [bid, ...prev]);
    setAuction((prev) => (
      prev
        ? { ...prev, currentPrice: bid.amount, highestBidderId: bid.bidderId }
        : prev
    ));
    setNewBidFlash(true);
    setTimeout(() => setNewBidFlash(false), 1200);

    if (feedRef.current) {
      feedRef.current.scrollTop = 0;
    }
  }, []);

  const { connected } = useBidSocket(auction?.status === 'ACTIVE' ? id : null, handleNewBid);

  const isSeller = Boolean(currentUserId && auction?.sellerId && currentUserId === auction.sellerId);
  const isExpired = Boolean(auction?.endedAt && new Date(auction.endedAt) <= new Date());
  const isActive = auction?.status === 'ACTIVE' && !isExpired;
  const auctionEnded = Boolean(auction?.status === 'ENDED' || auction?.status === 'SELECTING' || isExpired);
  const missingContactInfo = contactReady === false;
  const bidStep = useMemo(() => {
    const raw = auction?.bidStep ?? item?.bidStep ?? 1000;
    return Math.max(1, toSafeNumber(raw, 1000));
  }, [auction?.bidStep, item?.bidStep]);
  const minBid = useMemo(() => toSafeNumber(auction?.currentPrice, 0) + bidStep, [auction?.currentPrice, bidStep]);
  const canBid = Boolean(user && !isSeller && isActive && !missingContactInfo);
  const hasAnyBid = Boolean(auction?.highestBidderId);
  const canRevealWinner = Boolean(isSeller && auctionEnded && !selection && hasAnyBid);
  const noBidderAfterEnd = Boolean(isSeller && auctionEnded && !hasAnyBid);
  const formattedAmount = useMemo(() => formatNumberInput(amount), [amount]);

  const validateBidAmount = (parsedAmount) => {
    if (!parsedAmount || parsedAmount <= 0) {
      return 'Vui lòng nhập số tiền hợp lệ.';
    }

    if (parsedAmount < minBid) {
      return `Giá đặt tối thiểu hiện tại là ${formatCurrency(minBid)}.`;
    }

    return '';
  };

  const handleAmountStep = (direction) => {
    setBidError('');

    const currentValue = amount ? Number(amount) : 0;
    const safeCurrent = Number.isFinite(currentValue) && currentValue > 0 ? currentValue : 0;

    if (direction === 'up') {
      const nextValue = safeCurrent > 0 ? Math.max(minBid, safeCurrent + bidStep) : minBid;
      setAmount(String(nextValue));
      return;
    }

    const nextValue = safeCurrent > 0 ? Math.max(minBid, safeCurrent - bidStep) : minBid;
    setAmount(String(nextValue));
  };

  const handlePlaceBid = async (event) => {
    event.preventDefault();
    setBidError('');
    setBidSuccess('');
    const parsedAmount = Number(amount);
    const validationError = validateBidAmount(parsedAmount);

    if (validationError) {
      setBidError(validationError);
      return;
    }

    setBidLoading(true);

    try {
      await placeBidApi(id, parsedAmount);
      setBidSuccess('Đặt giá thành công.');
      setAmount('');
      setTimeout(() => setBidSuccess(''), 3000);
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data || 'Đặt giá thất bại.';
      setBidError(typeof message === 'string' ? message : 'Đặt giá thất bại.');
    } finally {
      setBidLoading(false);
    }
  };

  const handleEndAuction = async () => {
    setSellerLoading(true);
    setSellerError('');
    setSellerNotice('');

    try {
      const response = await endAuctionApi(id);
      setAuction(response?.data || null);
      setSellerNotice('Phiên đã được chốt. Bạn có thể lấy thông tin winner ở bước tiếp theo.');
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data || 'Không thể kết thúc phiên.';
      setSellerError(typeof message === 'string' ? message : 'Không thể kết thúc phiên.');
    } finally {
      setSellerLoading(false);
    }
  };

  const handleRevealWinner = async () => {
    setSellerLoading(true);
    setSellerError('');
    setSellerNotice('');

    try {
      const response = await confirmAuctionWinnerApi(id);
      const nextSelection = response?.data || null;
      setSelection(nextSelection);
      setAuction((prev) => (prev ? { ...prev, status: 'SELECTING' } : prev));

      if (nextSelection?.id) {
        await loadWinnerContact(nextSelection.id);
      }

      setSellerNotice('Đã lấy thông tin winner thành công.');
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data || 'Không thể lấy thông tin winner.';
      setSellerError(typeof message === 'string' ? message : 'Không thể lấy thông tin winner.');
    } finally {
      setSellerLoading(false);
    }
  };

  const handleUpdateSelectionStatus = async (status) => {
    if (!selection?.id) {
      return;
    }

    setSellerLoading(true);
    setSellerError('');
    setSellerNotice('');

    try {
      const response = await updateSelectionStatusApi(selection.id, status);
      setSelection(response?.data || selection);
      setSellerNotice(`Đã cập nhật trạng thái winner sang "${SELECTION_STATUS_LABELS[status] || status}".`);
    } catch (err) {
      const message = err?.response?.data?.message || err?.response?.data || 'Không thể cập nhật trạng thái winner.';
      setSellerError(typeof message === 'string' ? message : 'Không thể cập nhật trạng thái winner.');
    } finally {
      setSellerLoading(false);
    }
  };

  if (loadingAuction) {
    return (
      <div className="ad-loading">
        <span className="ad-spinner" />
        <span>Đang tải phiên đấu giá...</span>
      </div>
    );
  }

  if (pageError || !auction) {
    return (
      <div className="ad-loading">
        <p>{pageError || 'Không tìm thấy phiên đấu giá.'}</p>
        <button className="ad-back-btn" onClick={() => navigate(ROUTES.AUCTIONS)}>
          ← Quay lại
        </button>
      </div>
    );
  }

  return (
    <div className="ad-page">
      <div className="ad-topbar">
        <button className="ad-back-btn" onClick={() => navigate(ROUTES.AUCTIONS)}>
          ← Danh sách phiên
        </button>
        <div className="ad-topbar-right">
          <span className={`ad-ws-dot ${connected ? 'ad-ws-on' : 'ad-ws-off'}`} />
          <span className="ad-ws-label">{connected ? 'Kết nối thời gian thực' : 'Mất kết nối realtime'}</span>
        </div>
      </div>

      <div className="ad-layout">
        <div className="ad-left-column">
          <section className="ad-product-card">
            <div className="ad-product-media">
              {item?.imageUrls?.[0] ? (
                <img src={item.imageUrls[0]} alt={item.name || `Sản phẩm #${auction.itemId}`} />
              ) : (
                <span>Sản phẩm #{auction.itemId}</span>
              )}
            </div>

            <div className="ad-product-copy">
              <span className="ad-product-eyebrow">Sản phẩm #{auction.itemId}</span>
              <h1>{item?.name || `Sản phẩm #${auction.itemId}`}</h1>
              <p>{item?.description || 'Sản phẩm chưa có mô tả chi tiết.'}</p>

              <div className="ad-product-meta-grid">
                <div>
                  <span>Danh mục</span>
                  <strong>{item?.category || 'Khác'}</strong>
                </div>
                <div>
                  <span>Bắt đầu</span>
                  <strong>{auction.createdAt ? new Date(auction.createdAt).toLocaleString('vi-VN') : '--'}</strong>
                </div>
                <div>
                  <span>Trạng thái phiên</span>
                  <strong>{STATUS_LABELS[auction.status] || auction.status}</strong>
                </div>
                <div>
                  <span>Bước nhảy</span>
                  <strong>{formatCurrency(bidStep)}</strong>
                </div>
              </div>
            </div>
          </section>

          <section className="ad-info-card">
            <div className="ad-info-row">
              <span className="ad-info-label">Phiên</span>
              <span className="ad-info-val ad-mono">#{auction.id}</span>
            </div>
            <div className="ad-info-row">
              <span className="ad-info-label">Giá hiện tại</span>
              <strong className={`ad-current-price ${newBidFlash ? 'ad-price-flash' : ''}`}>
                {formatCurrency(auction.currentPrice)}
              </strong>
            </div>
            <div className="ad-info-row">
              <span className="ad-info-label">Giá khởi điểm</span>
              <span className="ad-mono">{formatCurrency(auction.startingPrice)}</span>
            </div>
            <div className="ad-info-row">
              <span className="ad-info-label">Kết thúc</span>
              <span>{auction.endedAt ? new Date(auction.endedAt).toLocaleString('vi-VN') : '--'}</span>
            </div>
            {!auctionEnded && auction.endedAt && (
              <div className="ad-info-row">
                <span className="ad-info-label">Thời gian còn lại</span>
                <span className="ad-time-left"><TimeLeft endedAt={auction.endedAt} /></span>
              </div>
            )}
          </section>
        </div>

        <div className="ad-right-column">
          {canBid && (
            <form className="ad-bid-form" onSubmit={handlePlaceBid}>
              <h2>Đặt giá</h2>
              <p className="ad-bid-hint">
                Giá tối thiểu hiện tại là <strong>{formatCurrency(minBid)}</strong>. Bạn có thể đặt bất kỳ mức giá nào từ mốc này trở lên.
                Bước nhảy tham khảo hiện tại là <strong>{formatCurrency(bidStep)}</strong>.
              </p>
              {bidError && <div className="ad-bid-error">{bidError}</div>}
              {bidSuccess && <div className="ad-bid-success">{bidSuccess}</div>}
              <div className="ad-bid-input-row">
                <div className="ad-bid-input-wrap">
                  <input
                    type="text"
                    className="ad-bid-input"
                    placeholder="Nhập số tiền (VND)"
                    inputMode="numeric"
                    value={formattedAmount}
                    onChange={(event) => {
                      setAmount(normalizeDigits(event.target.value));
                      setBidError('');
                    }}
                  />
                  <div className="ad-bid-stepper">
                    <button
                      type="button"
                      className="ad-stepper-btn"
                      onClick={() => handleAmountStep('up')}
                      aria-label="Tăng theo bước nhảy"
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      className="ad-stepper-btn"
                      onClick={() => handleAmountStep('down')}
                      aria-label="Giảm theo bước nhảy"
                    >
                      ▼
                    </button>
                  </div>
                </div>
                <button type="submit" className="ad-bid-btn" disabled={bidLoading}>
                  {bidLoading ? <span className="ad-spinner-sm" /> : 'Đặt giá'}
                </button>
              </div>
            </form>
          )}

          {user && !isSeller && missingContactInfo && (
            <div className="ad-notice">
              Bạn cần cập nhật email và số điện thoại trong <Link to={ROUTES.PROFILE}>Hồ sơ</Link> trước khi tham gia đấu giá.
            </div>
          )}

          {!user && !auctionEnded && (
            <div className="ad-notice">
              <Link to={ROUTES.LOGIN}>Đăng nhập</Link> để tham gia đặt giá.
            </div>
          )}

          {isSeller && (
            <section className="ad-seller-card">
              <div className="ad-seller-head">
                <div>
                  <span className="app-eyebrow">Hành động của seller</span>
                  <h2>Quản lý kết quả phiên</h2>
                </div>
              </div>

              {sellerError && <div className="ad-bid-error">{sellerError}</div>}
              {sellerNotice && <div className="ad-bid-success">{sellerNotice}</div>}

              {auction?.status === 'ACTIVE' && (
                <div className="ad-seller-block">
                  <p>
                    {isExpired
                      ? 'Phiên đã hết giờ nhưng chưa chốt. Bạn hãy bấm để kết thúc phiên và chuyển sang bước lấy thông tin winner.'
                      : 'Bạn có thể kết thúc thủ công phiên đấu giá nếu muốn dừng sớm quá trình bid.'}
                  </p>
                  <button type="button" className="app-btn-secondary" onClick={handleEndAuction} disabled={sellerLoading}>
                    {sellerLoading ? 'Đang xử lý...' : 'Kết thúc phiên'}
                  </button>
                </div>
              )}

              {canRevealWinner && (
                <div className="ad-seller-block">
                  <p>Phiên đã kết thúc. Bấm vào đây để lấy thông tin winner và tiếp tục xử lý giao dịch.</p>
                  <button type="button" className="app-btn-primary" onClick={handleRevealWinner} disabled={sellerLoading}>
                    {sellerLoading ? 'Đang lấy...' : 'Lấy thông tin winner'}
                  </button>
                </div>
              )}

              {noBidderAfterEnd && (
                <div className="ad-notice ad-notice-ended">
                  Phiên đã kết thúc nhưng chưa có người tham gia đấu giá.
                </div>
              )}

              {selection && (
                <div className="ad-seller-block">
                  <div className="ad-selection-summary">
                    <div>
                      <span className="ad-info-label">Winner</span>
                      <strong>Bidder #{selection.winnerId}</strong>
                    </div>
                    <div>
                      <span className="ad-info-label">Giá thắng</span>
                      <strong>{formatCurrency(selection.winningBid)}</strong>
                    </div>
                    <div>
                      <span className="ad-info-label">Trạng thái</span>
                      <strong>{SELECTION_STATUS_LABELS[selection.status] || selection.status}</strong>
                    </div>
                  </div>

                  <div className="ad-selection-actions">
                    <button
                      type="button"
                      className="ad-status-btn ad-status-btn-contacted"
                      onClick={() => handleUpdateSelectionStatus('CONTACTED')}
                      disabled={sellerLoading}
                    >
                      Đã liên hệ
                    </button>
                    <button
                      type="button"
                      className="ad-status-btn ad-status-btn-completed"
                      onClick={() => handleUpdateSelectionStatus('COMPLETED')}
                      disabled={sellerLoading}
                    >
                      Hoàn thành
                    </button>
                    <button
                      type="button"
                      className="ad-status-btn ad-status-btn-cancelled"
                      onClick={() => handleUpdateSelectionStatus('CANCELLED')}
                      disabled={sellerLoading}
                    >
                      Hủy giao dịch
                    </button>
                  </div>

                  <div className="ad-contact-block">
                    <h3>Thông tin liên hệ winner</h3>
                    <div className="ad-contact-grid">
                      <div>
                        <span>Họ tên</span>
                        <strong>{winnerContact?.fullName || 'Chưa cập nhật'}</strong>
                      </div>
                      <div>
                        <span>Số điện thoại</span>
                        <strong>{winnerContact?.phone || 'Chưa cập nhật'}</strong>
                      </div>
                      <div>
                        <span>Email</span>
                        <strong>{winnerContact?.email || 'Chưa cập nhật'}</strong>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </section>
          )}

          {!isSeller && auctionEnded && (
            <div className="ad-notice ad-notice-ended">
              Phiên đấu giá đã kết thúc. Seller sẽ xử lý bước lấy thông tin winner để liên hệ.
            </div>
          )}

          <section className="ad-right">
            <div className="ad-feed-header">
              <h2>Lịch sử đặt giá</h2>
              <span className="ad-feed-count">{history.length} lượt</span>
            </div>

            <div className="ad-feed" ref={feedRef}>
              {history.length === 0 && (
                <div className="ad-feed-empty">Chưa có lượt đặt giá nào.</div>
              )}

              {history.map((bid, index) => (
                <div key={bid.id || index} className={`ad-feed-item ${index === 0 && newBidFlash ? 'ad-feed-new' : ''}`}>
                  <div className="ad-feed-left">
                    <span className="ad-feed-avatar">{String(bid.bidderId || '?').slice(-2)}</span>
                    <div>
                      <span className="ad-feed-bidder">Bidder #{bid.bidderId}</span>
                      <span className="ad-feed-time">{timeAgo(bid.createdAt)}</span>
                    </div>
                  </div>

                  <div className="ad-feed-right">
                    <strong className="ad-feed-amount">{formatCurrency(bid.amount)}</strong>
                    {bid.antiSnipeTriggered && (
                      <span className="ad-feed-snipe" title="Anti-snipe: gia hạn thêm 5 phút">
                        +5m
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default AuctionDetail;
