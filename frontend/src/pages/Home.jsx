import React, { useState, useEffect } from 'react';
import { pollService } from '../services/pollService';
import './Style.css';

function Home() {
  const [polls, setPolls] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Form state để Thêm bình chọn mới (POST)
  const [showAddForm, setShowAddForm] = useState(false);
  const [newPoll, setNewPoll] = useState({
    title: '',
    category: 'Học thuật & Công nghệ',
    status: 'Đang diễn ra',
    isEnding: false,
    desc: '',
    opt1: '',
    opt2: '',
    votes1: 0,
    votes2: 0,
  });

  // 1. GET: Lấy danh sách bình chọn từ Backend khi load trang
  const fetchPolls = async () => {
    try {
      setLoading(true);
      const data = await pollService.getAll();
      // Khởi tạo các thuộc tính phụ cho client như selectedOption, hasVoted
      const initialized = data.map((p) => ({
        ...p,
        selectedOption: null,
        hasVoted: false,
      }));
      setPolls(initialized);
    } catch (error) {
      console.error('Lỗi khi tải danh sách cuộc bình chọn từ backend:', error);
      alert('Không thể kết nối đến Backend! Hãy đảm bảo Backend ASP.NET Core đang chạy.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPolls();
  }, []);

  // Chọn phương án 1 hoặc 2
  const handleSelectOption = (pollId, optionNum) => {
    setPolls(
      polls.map((poll) => {
        if (poll.id === pollId && !poll.hasVoted) {
          return { ...poll, selectedOption: optionNum };
        }
        return poll;
      })
    );
  };

  // 2. PUT: Xử lý khi bấm nút "Bỏ phiếu ngay" (gửi update số vote lên Backend)
  const handleVote = async (pollId) => {
    const targetPoll = polls.find((p) => p.id === pollId);
    if (!targetPoll) return;

    if (!targetPoll.selectedOption) {
      alert('Vui lòng click chọn 1 trong 2 phương án trước khi bấm Bỏ phiếu!');
      return;
    }
    if (targetPoll.hasVoted) return;

    const updatedPoll = {
      id: targetPoll.id,
      category: targetPoll.category,
      status: targetPoll.status,
      isEnding: targetPoll.isEnding,
      title: targetPoll.title,
      desc: targetPoll.desc,
      opt1: targetPoll.opt1,
      votes1: targetPoll.selectedOption === 1 ? targetPoll.votes1 + 1 : targetPoll.votes1,
      opt2: targetPoll.opt2,
      votes2: targetPoll.selectedOption === 2 ? targetPoll.votes2 + 1 : targetPoll.votes2,
    };

    try {
      await pollService.update(pollId, updatedPoll);
      setPolls(
        polls.map((poll) => {
          if (poll.id === pollId) {
            return {
              ...poll,
              votes1: updatedPoll.votes1,
              votes2: updatedPoll.votes2,
              hasVoted: true,
            };
          }
          return poll;
        })
      );
    } catch (error) {
      console.error('Lỗi khi gửi phiếu bầu lên backend (PUT):', error);
      alert('Bỏ phiếu thất bại! Kiểm tra kết nối backend.');
    }
  };

  // 3. POST: Thêm mới cuộc bình chọn
  const handleCreatePoll = async (e) => {
    e.preventDefault();
    if (!newPoll.title || !newPoll.opt1 || !newPoll.opt2) {
      alert('Vui lòng điền đầy đủ tiêu đề và 2 phương án!');
      return;
    }

    try {
      await pollService.create(newPoll);
      alert('Thêm cuộc bình chọn thành công (POST)!');
      setShowAddForm(false);
      setNewPoll({
        title: '',
        category: 'Học thuật & Công nghệ',
        status: 'Đang diễn ra',
        isEnding: false,
        desc: '',
        opt1: '',
        opt2: '',
        votes1: 0,
        votes2: 0,
      });
      fetchPolls();
    } catch (error) {
      console.error('Lỗi khi tạo cuộc bình chọn mới (POST):', error);
      alert('Thêm cuộc bình chọn thất bại!');
    }
  };

  // 4. DELETE: Xóa cuộc bình chọn
  const handleDeletePoll = async (pollId, title) => {
    if (!window.confirm(`Bạn có chắc muốn xóa cuộc bình chọn "${title}" (DELETE)?`)) {
      return;
    }

    try {
      await pollService.delete(pollId);
      alert('Đã xóa thành công (DELETE)!');
      setPolls(polls.filter((p) => p.id !== pollId));
    } catch (error) {
      console.error('Lỗi khi xóa cuộc bình chọn (DELETE):', error);
      alert('Xóa cuộc bình chọn thất bại!');
    }
  };

  // Lọc theo ô tìm kiếm
  const filteredPolls = polls.filter((poll) =>
    poll.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    poll.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Tính tổng số phiếu của toàn hệ thống
  const totalSystemVotes = polls.reduce((sum, p) => sum + p.votes1 + p.votes2, 21820);

  return (
    <div className="container">
      {/* Banner chính */}
      <div className="hero-box">
        <div className="hero-content">
          <span className="badge-hero">🔒 Nền tảng Bỏ phiếu Trực tuyến Bảo mật (Lab 2 - Fullstack)</span>
          <h1>Minh bạch hóa mọi quyết định tập thể của bạn</h1>
          <p>
            Hệ thống kết nối trực tiếp với <strong>ASP.NET Core Web API & Entity Framework Core</strong>.
            Hỗ trợ đầy đủ các phương thức <strong>GET, POST, PUT, DELETE</strong> qua Axios.
          </p>
          <div className="search-bar">
            <input
              type="text"
              placeholder="Tìm tên cuộc bình chọn hoặc danh mục..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <button className="btn-primary">Tìm kiếm</button>
          </div>
        </div>
      </div>

      {/* Số liệu thống kê */}
      <div className="stats-row">
        <div className="stat-card">
          <h2>{polls.length}</h2>
          <p>Cuộc bình chọn đã mở</p>
        </div>
        <div className="stat-card">
          <h2>{totalSystemVotes.toLocaleString()}+</h2>
          <p>Lượt phiếu hợp lệ</p>
        </div>
        <div className="stat-card">
          <h2>99.9%</h2>
          <p>Độ ổn định hệ thống</p>
        </div>
        <div className="stat-card">
          <h2>100%</h2>
          <p>Mã hóa & Xác thực</p>
        </div>
      </div>

      {/* Tiêu đề & Nút thêm cuộc bình chọn */}
      <div className="section-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2>Các cuộc bình chọn nổi bật</h2>
          <p style={{ color: '#64748b', marginTop: '4px', fontSize: '14px' }}>
            Click trực tiếp vào phương án bạn muốn chọn rồi bấm "Bỏ phiếu ngay" (PUT), hoặc thêm mới (POST), xóa (DELETE)
          </p>
        </div>
        <button
          className="btn-primary"
          style={{ background: '#10b981', borderColor: '#10b981' }}
          onClick={() => setShowAddForm(!showAddForm)}
        >
          {showAddForm ? '✕ Đóng form' : '+ Thêm bình chọn mới (POST)'}
        </button>
      </div>

      {/* Form thêm bình chọn mới (POST) */}
      {showAddForm && (
        <form
          onSubmit={handleCreatePoll}
          style={{
            background: '#ffffff',
            padding: '20px',
            borderRadius: '12px',
            boxShadow: '0 4px 12px rgba(0,0,0,0.08)',
            marginBottom: '24px',
            border: '1px solid #e2e8f0'
          }}
        >
          <h3 style={{ marginBottom: '16px', color: '#1e293b' }}>Thêm cuộc bình chọn mới (POST API)</h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>Tiêu đề bình chọn:</label>
              <input
                type="text"
                required
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                value={newPoll.title}
                onChange={(e) => setNewPoll({ ...newPoll, title: e.target.value })}
                placeholder="Ví dụ: Khảo sát chọn đồ uống party cuối kỳ"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>Danh mục:</label>
              <input
                type="text"
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                value={newPoll.category}
                onChange={(e) => setNewPoll({ ...newPoll, category: e.target.value })}
              />
            </div>
          </div>
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>Mô tả:</label>
            <textarea
              style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', resize: 'vertical' }}
              value={newPoll.desc}
              onChange={(e) => setNewPoll({ ...newPoll, desc: e.target.value })}
              placeholder="Mô tả nội dung cuộc khảo sát..."
            />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>Phương án 1:</label>
              <input
                type="text"
                required
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                value={newPoll.opt1}
                onChange={(e) => setNewPoll({ ...newPoll, opt1: e.target.value })}
                placeholder="Ví dụ: Trà sữa"
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '6px', fontWeight: 600 }}>Phương án 2:</label>
              <input
                type="text"
                required
                style={{ width: '100%', padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1' }}
                value={newPoll.opt2}
                onChange={(e) => setNewPoll({ ...newPoll, opt2: e.target.value })}
                placeholder="Ví dụ: Cà phê"
              />
            </div>
          </div>
          <button type="submit" className="btn-primary" style={{ background: '#2563eb' }}>
            Lưu cuộc bình chọn (POST)
          </button>
        </form>
      )}

      {loading ? (
        <div style={{ textAlign: 'center', padding: '40px', color: '#64748b' }}>
          Đang tải dữ liệu từ Backend ASP.NET Core...
        </div>
      ) : (
        <div className="card-grid">
          {filteredPolls.map((poll) => {
            const total = poll.votes1 + poll.votes2;
            const pct1 = total > 0 ? Math.round((poll.votes1 / total) * 100) : 50;
            const pct2 = total > 0 ? 100 - pct1 : 50;

            return (
              <div className="poll-card" key={poll.id}>
                <div>
                  <div className="poll-meta" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <span style={{ fontSize: '12px', color: '#2563eb', fontWeight: 600 }}>
                        {poll.category}
                      </span>
                      <span className={`status-tag ${poll.isEnding ? 'ending' : ''}`} style={{ marginLeft: '8px' }}>
                        {poll.status}
                      </span>
                    </div>
                    {/* Nút xóa cuộc bình chọn (DELETE) */}
                    <button
                      onClick={() => handleDeletePoll(poll.id, poll.title)}
                      title="Xóa cuộc bình chọn (DELETE)"
                      style={{
                        background: '#fee2e2',
                        color: '#dc2626',
                        border: 'none',
                        borderRadius: '4px',
                        padding: '3px 8px',
                        cursor: 'pointer',
                        fontSize: '12px',
                        fontWeight: 600,
                      }}
                    >
                      Xóa (DELETE)
                    </button>
                  </div>
                  <h3>{poll.title}</h3>
                  <p className="poll-desc">{poll.desc}</p>

                  {/* Phương án 1 */}
                  <div
                    className={`option-box ${poll.selectedOption === 1 ? 'selected' : ''}`}
                    onClick={() => handleSelectOption(poll.id, 1)}
                  >
                    <div className="option-label">
                      <span>
                        <input
                          type="radio"
                          checked={poll.selectedOption === 1}
                          readOnly
                          style={{ marginRight: '8px' }}
                        />
                        {poll.opt1}
                      </span>
                      <span>{pct1}% ({poll.votes1})</span>
                    </div>
                    <div className="progress-bg">
                      <div className="progress-fill" style={{ width: `${pct1}%` }}></div>
                    </div>
                  </div>

                  {/* Phương án 2 */}
                  <div
                    className={`option-box ${poll.selectedOption === 2 ? 'selected' : ''}`}
                    onClick={() => handleSelectOption(poll.id, 2)}
                  >
                    <div className="option-label">
                      <span>
                        <input
                          type="radio"
                          checked={poll.selectedOption === 2}
                          readOnly
                          style={{ marginRight: '8px' }}
                        />
                        {poll.opt2}
                      </span>
                      <span>{pct2}% ({poll.votes2})</span>
                    </div>
                    <div className="progress-bg">
                      <div className="progress-fill" style={{ width: `${pct2}%` }}></div>
                    </div>
                  </div>
                </div>

                <div className="poll-footer">
                  <span>📊 {total.toLocaleString()} phiếu</span>
                  {poll.hasVoted ? (
                    <button className="btn-voted" disabled>
                      ✓ Đã ghi nhận phiếu
                    </button>
                  ) : (
                    <button
                      className="btn-primary"
                      style={{ padding: '7px 14px', fontSize: '13px' }}
                      onClick={() => handleVote(poll.id)}
                    >
                      Bỏ phiếu ngay (PUT)
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default Home;
