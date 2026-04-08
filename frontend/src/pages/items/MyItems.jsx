import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { createAuctionFromItemApi, listMyAuctionsApi } from '../../apis/auctionApi';
import { getMyItemsApi } from '../../apis/itemApi';
import { getSelectionByAuctionApi } from '../../apis/selectionApi';
import ROUTES, { auctionDetailPath, itemDetailPath } from '../../constants/routes';
import './Items.css';

const ITEM_STATUS_META = {
  PENDING_REVIEW: { label: 'Chờ duyệt', className: 'app-tag-neutral' },
  NOT_AUCTIONED: { label: 'Chưa đấu giá', className: 'app-tag-primary' },
  AUCTIONING: { label: 'Đang đấu giá', className: 'app-tag-accent' },
  ENDED: { label: 'Đã kết thúc', className: 'app-tag-danger' },
  REJECTED: { label: 'Bị từ chối', className: 'app-tag-danger' },
};

const formatCurrency = (value) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(value || 0));

const formatDate = (value) => {
  if (!value) return '--';
  return new Date(value).toLocaleDateString('vi-VN');
};

const sortByCreatedDesc = (items) =>
  [...items].sort((left, right) => new Date(right?.createdAt || 0) - new Date(left?.createdAt || 0));

const isAuctionEnded = (linkedAuction) => {
  if (!linkedAuction) {
    return false;
  }

  if (linkedAuction.status === 'ENDED' || linkedAuction.status === 'SELECTING') {
    return true;
  }

  if (linkedAuction.endedAt) {
    return new Date(linkedAuction.endedAt) <= new Date();
  }

  return false;
};

const deriveDisplayStatus = (item, linkedAuction) => {
  if (item?.status === 'PENDING_REVIEW') {
    return 'PENDING_REVIEW';
  }

  if (item?.status === 'REJECTED') {
    return 'REJECTED';
  }

  if (!linkedAuction) {
    return 'NOT_AUCTIONED';
  }

  if (linkedAuction.status === 'PENDING') {
    return 'NOT_AUCTIONED';
  }

  if (isAuctionEnded(linkedAuction)) {
    return 'ENDED';
  }

  return 'AUCTIONING';
};

const MyItems = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');
  const [actionError, setActionError] = useState('');
  const [creatingItemId, setCreatingItemId] = useState(null);

  useEffect(() => {
    let alive = true;

    const loadItems = async () => {
      try {
        const [itemsResponse, auctionsResponse] = await Promise.all([getMyItemsApi(), listMyAuctionsApi()]);
        const nextItems = Array.isArray(itemsResponse?.data) ? itemsResponse.data : [];
        const nextAuctions = Array.isArray(auctionsResponse?.data) ? auctionsResponse.data : [];

        const selectionResponses = await Promise.allSettled(
          nextAuctions.map((auction) => getSelectionByAuctionApi(auction.id))
        );

        if (!alive) {
          return;
        }

        const auctionMap = nextAuctions.reduce((acc, auction, index) => {
          const selectionResponse = selectionResponses[index];
          const selection =
            selectionResponse?.status === 'fulfilled' ? selectionResponse.value?.data || null : null;

          acc[auction.itemId] = {
            ...auction,
            selectionStatus: selection?.status || null,
          };
          return acc;
        }, {});

        const normalizedItems = sortByCreatedDesc(nextItems).map((item) => {
          const linkedAuction = auctionMap[item.id] || null;

          return {
            ...item,
            linkedAuction,
            displayStatus: deriveDisplayStatus(item, linkedAuction),
          };
        });

        setItems(normalizedItems);
      } catch {
        if (alive) {
          setError('Không thể tải danh sách sản phẩm của bạn.');
        }
      } finally {
        if (alive) {
          setLoading(false);
        }
      }
    };

    loadItems();

    return () => {
      alive = false;
    };
  }, []);

  const filteredItems = useMemo(() => {
    if (filter === 'ALL') {
      return items;
    }

    return items.filter((item) => item?.displayStatus === filter);
  }, [filter, items]);

  const handleCreateAuction = async (itemId) => {
    setCreatingItemId(itemId);
    setActionError('');

    try {
      const response = await createAuctionFromItemApi(itemId);
      const createdAuction = response?.data;

      if (createdAuction?.id) {
        setItems((prev) =>
          prev.map((item) =>
            item.id === itemId
              ? {
                  ...item,
                  linkedAuction: createdAuction,
                  displayStatus: deriveDisplayStatus(item, createdAuction),
                }
              : item
          )
        );
        navigate(auctionDetailPath(createdAuction.id));
        return;
      }

      setActionError('Tạo phiên đấu giá thành công nhưng không lấy được thông tin phiên mới.');
    } catch (err) {
      const message =
        err?.response?.data?.message ||
        err?.response?.data ||
        'Không thể tạo phiên đấu giá từ sản phẩm này.';
      setActionError(typeof message === 'string' ? message : 'Không thể tạo phiên đấu giá từ sản phẩm này.');
    } finally {
      setCreatingItemId(null);
    }
  };

  return (
    <div className="app-page item-page">
      <section className="app-hero">
        <div className="app-hero-copy">
          <h1>Sản phẩm của tôi</h1>
        </div>

        <div className="app-actions">
          <Link to={ROUTES.ADD_ITEM} className="app-btn-primary">
            Thêm sản phẩm
          </Link>
        </div>
      </section>

      <section className="app-panel">
        <div className="app-panel-head">
          <div>
            <h2>Danh sách sản phẩm</h2>
          </div>

          <div className="item-filter-group">
            {['ALL', 'PENDING_REVIEW', 'NOT_AUCTIONED', 'AUCTIONING', 'ENDED', 'REJECTED'].map((status) => (
              <button
                key={status}
                type="button"
                className={`item-filter-btn${filter === status ? ' active' : ''}`}
                onClick={() => setFilter(status)}
              >
                {status === 'ALL' ? 'Tất cả' : ITEM_STATUS_META[status]?.label || status}
              </button>
            ))}
          </div>
        </div>

        {loading && <div className="app-loading">Đang tải sản phẩm...</div>}
        {error && <div className="app-error">{error}</div>}
        {!loading && !error && actionError && <div className="app-error">{actionError}</div>}
        {!loading && !error && filteredItems.length === 0 && (
          <div className="app-empty">Chưa có sản phẩm phù hợp với bộ lọc hiện tại.</div>
        )}

        {!loading && !error && filteredItems.length > 0 && (
          <div className="app-list">
            {filteredItems.map((item) => {
              const cover = item?.imageUrls?.[0];
              const statusMeta = ITEM_STATUS_META[item?.displayStatus] || ITEM_STATUS_META.NOT_AUCTIONED;
              const linkedAuction = item?.linkedAuction || null;

              return (
                <article key={item.id} className="item-list-card">
                  <div className="item-list-cover">
                    {cover ? <img src={cover} alt={item.name} /> : <span>{String(item?.name || 'P').charAt(0)}</span>}
                  </div>

                  <div className="item-list-copy">
                    <div className="item-list-head">
                      <h3>{item.name || `Sản phẩm #${item.id}`}</h3>
                      <span className={`app-tag ${statusMeta.className}`}>{statusMeta.label}</span>
                    </div>

                    <p>{item.description || 'Chưa có mô tả.'}</p>

                    <div className="item-list-meta">
                      <span>Danh mục: {item.category || 'Khác'}</span>
                      <span>Giá khởi điểm: {formatCurrency(item.startingPrice)}</span>
                      <span>Ngày gửi: {formatDate(item.createdAt)}</span>
                    </div>

                    {linkedAuction && (
                      <div className="app-success">
                        Sản phẩm này đã có phiên đấu giá #{linkedAuction.id}. Bạn có thể vào xem chi tiết phiên.
                      </div>
                    )}

                    {item.displayStatus === 'REJECTED' && item.rejectionReason && (
                      <div className="item-reject-note">Lý do từ chối: {item.rejectionReason}</div>
                    )}
                  </div>

                  <div className="item-list-actions">
                    {item.displayStatus === 'PENDING_REVIEW' && (
                      <Link to={itemDetailPath(item.id)} className="app-btn-primary">
                        Chỉnh sửa
                      </Link>
                    )}
                    {item.displayStatus === 'NOT_AUCTIONED' && !linkedAuction && (
                      <button
                        type="button"
                        className="app-btn-primary"
                        onClick={() => handleCreateAuction(item.id)}
                        disabled={creatingItemId === item.id}
                      >
                        {creatingItemId === item.id ? 'Đang tạo phiên...' : 'Tạo phiên đấu giá'}
                      </button>
                    )}
                    {linkedAuction && (
                      <Link to={auctionDetailPath(linkedAuction.id)} className="app-btn-primary">
                        Xem phiên đã tạo
                      </Link>
                    )}
                    {item.displayStatus !== 'PENDING_REVIEW' && (
                      <Link to={itemDetailPath(item.id)} className="app-btn-secondary">
                        Xem chi tiết
                      </Link>
                    )}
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

export default MyItems;
