import { Link } from 'react-router-dom';
import ROUTES from '../../constants/routes';
import './About.css';

const ROLE_CARDS = [
  {
    title: 'Người bán',
    description:
      'Đăng sản phẩm, gửi admin duyệt, mở phiên đấu giá sau khi được chấp thuận và xác nhận winner khi phiên kết thúc.',
  },
  {
    title: 'Người mua',
    description:
      'Theo dõi các phiên đang diễn ra, đặt giá công khai và cạnh tranh minh bạch để trở thành người thắng đấu giá.',
  },
  {
    title: 'Admin',
    description:
      'Kiểm duyệt nội dung sản phẩm, duyệt hoặc từ chối bài đăng để đảm bảo dữ liệu hiển thị trên sàn đáng tin cậy.',
  },
];

const FLOW_STEPS = [
  {
    index: '01',
    title: 'Đăng sản phẩm',
    description: 'Người bán tạo bài đăng với tên sản phẩm, danh mục, giá khởi điểm, mô tả và hình ảnh.',
  },
  {
    index: '02',
    title: 'Chờ admin duyệt',
    description: 'Admin xem thông tin sản phẩm và quyết định duyệt hoặc từ chối trước khi cho phép mở đấu giá.',
  },
  {
    index: '03',
    title: 'Mở phiên đấu giá',
    description: 'Khi sản phẩm đã được duyệt, người bán tạo phiên để người mua vào đặt giá theo thời gian thực.',
  },
  {
    index: '04',
    title: 'Chốt winner và liên hệ',
    description: 'Sau khi hết giờ, seller xác nhận winner và xem thông tin liên hệ để hai bên tự giao dịch ngoài hệ thống.',
  },
];

const PRINCIPLES = [
  'C2C rõ ràng: người dùng đăng bán trực tiếp cho người dùng khác thông qua cơ chế đấu giá.',
  'Kiểm duyệt trước khi mở phiên để giảm bài đăng kém chất lượng hoặc sai thông tin.',
  'Thông tin liên hệ chỉ được lộ ở bước chốt winner, giữ trải nghiệm gọn và đúng luồng nghiệp vụ.',
];

const About = () => {
  return (
    <div className="app-page about-page">
      <section className="app-hero about-hero">
        <div className="app-hero-copy about-hero-copy">
          <span className="app-eyebrow">Về Gavel</span>
          <h1>Nền tảng đấu giá C2C kết nối người bán và người mua trong một luồng đơn giản</h1>
          <p>
            Gavel được xây dựng theo mô hình C2C, nơi người dùng có thể đăng món đồ của mình, chờ admin duyệt bài,
            mở phiên đấu giá và chốt người thắng một cách minh bạch. Trọng tâm của hệ thống là giúp seller và buyer
            giao dịch với nhau dễ hiểu, còn admin giữ vai trò kiểm duyệt nội dung trước khi sản phẩm được đưa lên sàn.
          </p>

          <div className="app-actions">
            <Link to={ROUTES.AUCTIONS} className="app-btn-primary">
              Xem phiên đấu giá
            </Link>
            <Link to={ROUTES.ADD_ITEM} className="app-btn-secondary">
              Đăng sản phẩm
            </Link>
          </div>
        </div>

      </section>

      <section className="about-grid">
        {ROLE_CARDS.map((card) => (
          <article key={card.title} className="app-panel about-role-card">
            <h2>{card.title}</h2>
            <p>{card.description}</p>
          </article>
        ))}
      </section>

      <section className="app-panel">
        <div className="app-panel-head">
          <div>
            <h2>Luồng hoạt động của hệ thống</h2>
            <p>Toàn bộ trải nghiệm được tổ chức theo một luồng rõ ràng từ đăng sản phẩm đến chốt người thắng.</p>
          </div>
        </div>

        <div className="about-steps">
          {FLOW_STEPS.map((step) => (
            <article key={step.index}>
              <span>{step.index}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="app-panel about-principles">
        <div className="app-panel-head">
          <div>
            <h2>Điều Gavel tập trung</h2>
            <p>Hệ thống được thiết kế để đúng với bài toán đấu giá C2C, không ôm quá nhiều bước ngoài phạm vi.</p>
          </div>
        </div>

        <div className="about-principle-list">
          {PRINCIPLES.map((principle) => (
            <article key={principle} className="about-principle-item">
              <span className="about-principle-dot" />
              <p>{principle}</p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
};

export default About;
