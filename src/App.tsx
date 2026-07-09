import React, { useState, useEffect, useMemo } from 'react';
import { 
  TrendingUp, 
  Coins, 
  Scale, 
  Video, 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  Calendar, 
  ChevronLeft, 
  ChevronRight, 
  BarChart3, 
  LineChart, 
  DollarSign, 
  Wallet, 
  ShoppingBag, 
  Share2, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  Layers, 
  Cpu, 
  Users, 
  Download, 
  Upload, 
  RefreshCw, 
  ArrowUpRight, 
  ArrowDownRight,
  TrendingDown,
  Info,
  Check,
  Cloud,
  CloudOff,
  LogOut,
  FileText,
  FolderOpen
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { MonetizationChannel, Leverage, SocialPlatform, DailyLog, SaleItem, ExpenseItem, PlatformDailyMetric } from './types';
import { initAuth, googleSignIn, logout } from './lib/firebase';
import { listBackupFiles, readBackupFile, saveBackupFile, deleteDriveFile, exportTextReport, DriveFile } from './lib/drive';
import { User } from 'firebase/auth';

// Initial Vietnamese mock data for a digital solopreneur
const INITIAL_CHANNELS: MonetizationChannel[] = [
  { id: 'ch-1', name: 'Trading (Giao dịch tài chính)', productName: 'Lợi nhuận Giao dịch FX/Vàng', price: 2500000 },
  { id: 'ch-2', name: 'Bán khóa học Online', productName: 'Khóa học AI Video Mastery', price: 1200000 },
  { id: 'ch-3', name: 'Tiếp thị liên kết (Affiliate)', productName: 'Hoa hồng Hosting & AI Tools', price: 150000 },
  { id: 'ch-4', name: 'Bán BOT EA tự động', productName: 'EA Grid Scalper Pro v5', price: 4500000 },
  { id: 'ch-5', name: 'Doanh thu YouTube & Adsense', productName: 'Quảng cáo & Nhà tài trợ', price: 300000 },
];

const INITIAL_LEVERAGES: Leverage[] = [
  { id: 'lev-1', name: 'Công nghệ AI nâng cao', type: 'Công nghệ', description: 'Sử dụng ChatGPT viết kịch bản hàng loạt, Midjourney thiết kế ảnh bìa (thumbnail), ElevenLabs lồng tiếng tự động giúp nhân 10 tốc độ sản xuất.' },
  { id: 'lev-2', name: 'Kiến thức chuyên môn & Trải nghiệm', type: 'Cá nhân', description: 'Hơn 4 năm kinh nghiệm trading thực chiến và phát triển phần mềm, tạo uy tín thương hiệu cá nhân cực tốt để bán khóa học và EA.' },
  { id: 'lev-3', name: 'Nền tảng mạng xã hội đa kênh', type: 'Truyền thông', description: 'Đăng 1 video gốc đồng thời lên YouTube Shorts, TikTok, Facebook Reels và Instagram Reels để thu hút tệp người xem rộng lớn với chi phí 0đ.' },
  { id: 'lev-4', name: 'Nền tảng quảng cáo (Facebook/Google Ads)', type: 'Vốn', description: 'Chạy quảng cáo chuyển đổi trực tiếp vào phễu email để tặng quà miễn phí, sau đó tiếp thị tự động bán khóa học.' },
  { id: 'lev-5', name: 'Tự động hóa phễu bán hàng (BOT & Web)', type: 'Công nghệ', description: 'Hệ thống tự động kích hoạt tài khoản khóa học và gửi mã kích hoạt BOT EA ngay sau khi khách hàng chuyển khoản thành công.' }
];

const INITIAL_PLATFORMS: SocialPlatform[] = [
  { id: 'plat-1', name: 'YouTube Shorts', defaultTargetVideos: 1 },
  { id: 'plat-2', name: 'TikTok', defaultTargetVideos: 2 },
  { id: 'plat-3', name: 'Facebook Reels', defaultTargetVideos: 1 },
  { id: 'plat-4', name: 'X (Twitter)', defaultTargetVideos: 1 },
];

// Seed data from July 2nd to July 8th, 2026
const INITIAL_DAILY_LOGS: Record<string, DailyLog> = {
  '2026-07-02': {
    date: '2026-07-02',
    platformMetrics: [
      { platformId: 'plat-1', expectedVideos: 1, actualVideos: 1, views: 3200 },
      { platformId: 'plat-2', expectedVideos: 2, actualVideos: 2, views: 5400 },
      { platformId: 'plat-3', expectedVideos: 1, actualVideos: 1, views: 1800 },
      { platformId: 'plat-4', expectedVideos: 1, actualVideos: 0, views: 0 },
    ],
    sales: [
      { id: 's-1', channelId: 'ch-3', productName: 'Hoa hồng Hosting & AI Tools', quantity: 4, price: 150000 },
      { id: 's-2', channelId: 'ch-2', productName: 'Khóa học AI Video Mastery', quantity: 1, price: 1200000 },
    ],
    expenses: [
      { id: 'e-1', category: 'Quảng cáo', amount: 500000, description: 'Chạy thử nghiệm Facebook Ads tìm học viên' },
      { id: 'e-2', category: 'Sinh hoạt', amount: 150000, description: 'Ăn trưa và cà phê đối tác' }
    ],
    notes: 'Ngày đầu tiên khởi động chiến dịch video ngắn. Lượt xem TikTok khá ổn. Bán được 1 khóa học đầu tiên qua video.'
  },
  '2026-07-03': {
    date: '2026-07-03',
    platformMetrics: [
      { platformId: 'plat-1', expectedVideos: 1, actualVideos: 1, views: 4100 },
      { platformId: 'plat-2', expectedVideos: 2, actualVideos: 3, views: 7800 },
      { platformId: 'plat-3', expectedVideos: 1, actualVideos: 1, views: 2500 },
      { platformId: 'plat-4', expectedVideos: 1, actualVideos: 1, views: 350 },
    ],
    sales: [
      { id: 's-3', channelId: 'ch-1', productName: 'Lợi nhuận Giao dịch FX/Vàng', quantity: 1, price: 2500000 },
      { id: 's-4', channelId: 'ch-2', productName: 'Khóa học AI Video Mastery', quantity: 2, price: 1200000 },
    ],
    expenses: [
      { id: 'e-3', category: 'Quảng cáo', amount: 500000, description: 'Duy trì Facebook Ads tìm học viên' },
      { id: 'e-4', category: 'Phần mềm', amount: 350000, description: 'Gia hạn phần mềm Canva & CapCut Pro' }
    ],
    notes: 'Trading có lợi nhuận tốt hôm nay. Video đăng TikTok bùng nổ nhẹ đạt gần 8k views giúp bán được thêm 2 khóa học.'
  },
  '2026-07-04': {
    date: '2026-07-04',
    platformMetrics: [
      { platformId: 'plat-1', expectedVideos: 1, actualVideos: 1, views: 3800 },
      { platformId: 'plat-2', expectedVideos: 2, actualVideos: 1, views: 4200 },
      { platformId: 'plat-3', expectedVideos: 1, actualVideos: 1, views: 1900 },
      { platformId: 'plat-4', expectedVideos: 1, actualVideos: 1, views: 420 },
    ],
    sales: [
      { id: 's-5', channelId: 'ch-3', productName: 'Hoa hồng Hosting & AI Tools', quantity: 2, price: 150000 },
    ],
    expenses: [
      { id: 'e-5', category: 'Quảng cáo', amount: 600000, description: 'Tăng ngân sách test quảng cáo mới' }
    ],
    notes: 'Hôm nay mệt nên chỉ up được 1 video TikTok thay vì 2. Doanh thu hơi chững, chủ yếu từ affiliate link.'
  },
  '2026-07-05': {
    date: '2026-07-05',
    platformMetrics: [
      { platformId: 'plat-1', expectedVideos: 1, actualVideos: 1, views: 5900 },
      { platformId: 'plat-2', expectedVideos: 2, actualVideos: 2, views: 9200 },
      { platformId: 'plat-3', expectedVideos: 1, actualVideos: 2, views: 4100 },
      { platformId: 'plat-4', expectedVideos: 1, actualVideos: 1, views: 600 },
    ],
    sales: [
      { id: 's-6', channelId: 'ch-4', productName: 'EA Grid Scalper Pro v5', quantity: 1, price: 4500000 },
      { id: 's-7', channelId: 'ch-2', productName: 'Khóa học AI Video Mastery', quantity: 1, price: 1200000 },
    ],
    expenses: [
      { id: 'e-6', category: 'Quảng cáo', amount: 600000, description: 'Duy trì Facebook Ads tìm học viên' },
      { id: 'e-7', category: 'Nhân sự', amount: 1000000, description: 'Thuê designer thiết kế banner landing page' }
    ],
    notes: 'Ngày Chủ Nhật bùng nổ! Đã chốt được đơn hàng BOT EA trị giá 4.5 triệu đồng từ một khách hàng xem YouTube Shorts.'
  },
  '2026-07-06': {
    date: '2026-07-06',
    platformMetrics: [
      { platformId: 'plat-1', expectedVideos: 1, actualVideos: 1, views: 6500 },
      { platformId: 'plat-2', expectedVideos: 2, actualVideos: 2, views: 11000 },
      { platformId: 'plat-3', expectedVideos: 1, actualVideos: 1, views: 3200 },
      { platformId: 'plat-4', expectedVideos: 1, actualVideos: 2, views: 850 },
    ],
    sales: [
      { id: 's-8', channelId: 'ch-1', productName: 'Lợi nhuận Giao dịch FX/Vàng', quantity: 1, price: -1000000 }, // Thua lỗ trading nhẹ
      { id: 's-9', channelId: 'ch-2', productName: 'Khóa học AI Video Mastery', quantity: 3, price: 1200000 },
      { id: 's-10', channelId: 'ch-5', productName: 'Quảng cáo & Nhà tài trợ', quantity: 1, price: 500000 },
    ],
    expenses: [
      { id: 'e-8', category: 'Quảng cáo', amount: 600000, description: 'Quảng cáo Facebook tìm học viên' },
      { id: 'e-9', category: 'Khác', amount: 200000, description: 'Gửi xe & cơm tối' }
    ],
    notes: 'Trading bị dính SL âm 1 triệu VND, tuy nhiên doanh thu từ Khóa học bù lại rất tốt nhờ video TikTok lên xu hướng đạt 11k views!'
  },
  '2026-07-07': {
    date: '2026-07-07',
    platformMetrics: [
      { platformId: 'plat-1', expectedVideos: 1, actualVideos: 1, views: 7200 },
      { platformId: 'plat-2', expectedVideos: 2, actualVideos: 2, views: 12500 },
      { platformId: 'plat-3', expectedVideos: 1, actualVideos: 1, views: 3900 },
      { platformId: 'plat-4', expectedVideos: 1, actualVideos: 1, views: 900 },
    ],
    sales: [
      { id: 's-11', channelId: 'ch-2', productName: 'Khóa học AI Video Mastery', quantity: 2, price: 1200000 },
      { id: 's-12', channelId: 'ch-4', productName: 'EA Grid Scalper Pro v5', quantity: 1, price: 4500000 },
      { id: 's-13', channelId: 'ch-3', productName: 'Hoa hồng Hosting & AI Tools', quantity: 5, price: 150000 },
    ],
    expenses: [
      { id: 'e-10', category: 'Quảng cáo', amount: 800000, description: 'Mở rộng ngân sách quảng cáo vì phễu hoạt động tốt' },
      { id: 'e-11', category: 'Phần mềm', amount: 450000, description: 'Gia hạn gói Zoom họp trực tuyến và ChatGPT Team' }
    ],
    notes: 'Kỷ lục doanh thu mới! Đạt tổng cộng hơn 7.6 triệu VND trong một ngày. Khách hàng bắt đầu tự động tìm đến từ phễu video ngắn.'
  },
  '2026-07-08': {
    date: '2026-07-08',
    platformMetrics: [
      { platformId: 'plat-1', expectedVideos: 1, actualVideos: 1, views: 8000 },
      { platformId: 'plat-2', expectedVideos: 2, actualVideos: 2, views: 15000 },
      { platformId: 'plat-3', expectedVideos: 1, actualVideos: 1, views: 4500 },
      { platformId: 'plat-4', expectedVideos: 1, actualVideos: 1, views: 1100 },
    ],
    sales: [
      { id: 's-14', channelId: 'ch-2', productName: 'Khóa học AI Video Mastery', quantity: 1, price: 1200000 },
      { id: 's-15', channelId: 'ch-1', productName: 'Lợi nhuận Giao dịch FX/Vàng', quantity: 1, price: 1500000 },
    ],
    expenses: [
      { id: 'e-12', category: 'Quảng cáo', amount: 800000, description: 'Quảng cáo Facebook Ads' },
      { id: 'e-13', category: 'Sinh hoạt', amount: 120000, description: 'Mua cà phê và đồ ăn nhẹ làm việc ban đêm' }
    ],
    notes: 'Ngày hôm nay đang tiến triển rất tốt. Views tiếp tục tăng trưởng ổn định trên mọi nền tảng.'
  }
};

export default function App() {
  // Navigation Tabs: 'dashboard' (Thống kê), 'daily' (Tiến độ Hàng ngày), 'setup' (Thiết lập biến số)
  const [activeTab, setActiveTab] = useState<'dashboard' | 'daily' | 'setup'>('dashboard');
  
  // Date selection for daily logging
  const [selectedDate, setSelectedDate] = useState<string>('2026-07-08');

  // Google Drive Integration States
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [driveFiles, setDriveFiles] = useState<DriveFile[]>([]);
  const [isDriveLoading, setIsDriveLoading] = useState(false);
  const [showDriveModal, setShowDriveModal] = useState(false);
  const [showDriveBackupConfirm, setShowDriveBackupConfirm] = useState(false);
  const [showDriveRestoreConfirm, setShowDriveRestoreConfirm] = useState<string | null>(null); // fileId
  const [showDriveExportConfirm, setShowDriveExportConfirm] = useState(false);
  
  // Stats filtering period: '7days' | '30days' | 'month' | 'year' | 'all'
  const [statsPeriod, setStatsPeriod] = useState<'7days' | '30days' | 'month' | 'year' | 'all'>('7days');
  
  // Specific report filters for monetization channel and social platform
  const [selectedStatsChannelId, setSelectedStatsChannelId] = useState<string>('all');
  const [selectedStatsPlatformId, setSelectedStatsPlatformId] = useState<string>('all');

  // App State with localStorage loading
  const [channels, setChannels] = useState<MonetizationChannel[]>(() => {
    const saved = localStorage.getItem('earn_plan_channels');
    return saved ? JSON.parse(saved) : INITIAL_CHANNELS;
  });

  const [leverages, setLeverages] = useState<Leverage[]>(() => {
    const saved = localStorage.getItem('earn_plan_leverages');
    return saved ? JSON.parse(saved) : INITIAL_LEVERAGES;
  });

  const [platforms, setPlatforms] = useState<SocialPlatform[]>(() => {
    const saved = localStorage.getItem('earn_plan_platforms');
    return saved ? JSON.parse(saved) : INITIAL_PLATFORMS;
  });

  const [dailyLogs, setDailyLogs] = useState<Record<string, DailyLog>>(() => {
    const saved = localStorage.getItem('earn_plan_daily_logs');
    return saved ? JSON.parse(saved) : INITIAL_DAILY_LOGS;
  });

  // Success & Error custom toast simulation in layout (replaces window.alert)
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  // Sync with localStorage
  useEffect(() => {
    localStorage.setItem('earn_plan_channels', JSON.stringify(channels));
  }, [channels]);

  useEffect(() => {
    localStorage.setItem('earn_plan_leverages', JSON.stringify(leverages));
  }, [leverages]);

  useEffect(() => {
    localStorage.setItem('earn_plan_platforms', JSON.stringify(platforms));
  }, [platforms]);

  useEffect(() => {
    localStorage.setItem('earn_plan_daily_logs', JSON.stringify(dailyLogs));
  }, [dailyLogs]);

  // Utility to show toast message
  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Google Drive Integration Logic
  useEffect(() => {
    const unsubscribe = initAuth(
      (currentUser, token) => {
        setUser(currentUser);
        setAccessToken(token);
        fetchDriveFiles(token);
      },
      () => {
        setUser(null);
        setAccessToken(null);
        setDriveFiles([]);
      }
    );
    return () => unsubscribe();
  }, []);

  const fetchDriveFiles = async (token: string) => {
    setIsDriveLoading(true);
    try {
      const files = await listBackupFiles(token);
      setDriveFiles(files);
    } catch (err: any) {
      console.error(err);
      showToast('Không thể tải tệp từ Google Drive: ' + err.message, 'error');
    } finally {
      setIsDriveLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      setIsDriveLoading(true);
      const res = await googleSignIn();
      if (res) {
        setUser(res.user);
        setAccessToken(res.accessToken);
        showToast(`Đã kết nối tài khoản Google: ${res.user.displayName}`, 'success');
        fetchDriveFiles(res.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      showToast('Đăng nhập Google thất bại: ' + err.message, 'error');
    } finally {
      setIsDriveLoading(false);
    }
  };

  const handleGoogleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setAccessToken(null);
      setDriveFiles([]);
      showToast('Đã ngắt kết nối Google Drive', 'success');
    } catch (err: any) {
      console.error(err);
      showToast('Đăng xuất thất bại: ' + err.message, 'error');
    }
  };

  const getAppStateForBackup = () => {
    return {
      channels,
      leverages,
      platforms,
      dailyLogs,
      version: '1.0.0',
      exportedAt: new Date().toISOString()
    };
  };

  const handleBackupToDrive = async () => {
    if (!accessToken) {
      showToast('Vui lòng kết nối Google Drive trước!', 'error');
      return;
    }
    setIsDriveLoading(true);
    try {
      const existingFile = driveFiles.find(f => f.name === 'ke_hoach_kiem_tien_backup.json');
      const filename = 'ke_hoach_kiem_tien_backup.json';
      const backupData = getAppStateForBackup();
      
      await saveBackupFile(
        accessToken,
        filename,
        backupData,
        existingFile?.id
      );

      showToast(`Đã đồng bộ & lưu bản sao lên Google Drive thành công!`, 'success');
      fetchDriveFiles(accessToken);
      setShowDriveBackupConfirm(false);
    } catch (err: any) {
      console.error(err);
      showToast('Lưu bản sao thất bại: ' + err.message, 'error');
    } finally {
      setIsDriveLoading(false);
    }
  };

  const handleRestoreFromDrive = async (fileId: string) => {
    if (!accessToken) return;
    setIsDriveLoading(true);
    try {
      const data = await readBackupFile(accessToken, fileId);
      if (data.channels && data.leverages && data.platforms && data.dailyLogs) {
        setChannels(data.channels);
        setLeverages(data.leverages);
        setPlatforms(data.platforms);
        setDailyLogs(data.dailyLogs);
        showToast('Đã khôi phục toàn bộ dữ liệu từ Google Drive thành công!', 'success');
        setShowDriveRestoreConfirm(null);
        setShowDriveModal(false);
      } else {
        showToast('Tệp backup không đúng định dạng chuẩn của ứng dụng!', 'error');
      }
    } catch (err: any) {
      console.error(err);
      showToast('Khôi phục dữ liệu thất bại: ' + err.message, 'error');
    } finally {
      setIsDriveLoading(false);
    }
  };

  const handleDeleteFromDrive = async (fileId: string) => {
    if (!accessToken) return;
    setIsDriveLoading(true);
    try {
      await deleteDriveFile(accessToken, fileId);
      showToast('Đã xóa bản sao thành công!', 'success');
      fetchDriveFiles(accessToken);
    } catch (err: any) {
      console.error(err);
      showToast('Xóa tệp thất bại: ' + err.message, 'error');
    } finally {
      setIsDriveLoading(false);
    }
  };

  const handleExportReportToDrive = async () => {
    if (!accessToken) return;
    setIsDriveLoading(true);
    try {
      let report = `==================================================\n`;
      report += `BÁO CÁO KẾ HOẠCH KIẾM TIỀN & CHI TIÊU ĐIỆN TỬ\n`;
      report += `Ngày xuất báo cáo: ${new Date().toLocaleDateString('vi-VN')} ${new Date().toLocaleTimeString('vi-VN')}\n`;
      report += `==================================================\n\n`;

      report += `1. CÁC KÊNH KIẾM TIỀN ĐANG TRIỂN KHAI:\n`;
      channels.forEach((c, idx) => {
        report += `   [${idx + 1}] ${c.name} - Sản phẩm: ${c.productName} - Giá: ${formatVND(c.price)}\n`;
      });
      report += `\n`;

      report += `2. ĐÒN BẨY CHIẾN LƯỢC SỬ DỤNG:\n`;
      leverages.forEach((l, idx) => {
        report += `   [${idx + 1}] ${l.name} (${l.type})\n`;
        report += `       Mô tả: ${l.description}\n`;
      });
      report += `\n`;

      report += `3. NỀN TẢNG MẠNG XÃ HỘI CHỦ LỰC:\n`;
      platforms.forEach((p, idx) => {
        report += `   [${idx + 1}] ${p.name} (Mục tiêu: ${p.defaultTargetVideos} video/ngày)\n`;
      });
      report += `\n`;

      report += `4. TỔNG KẾT TÀI CHÍNH & HIỆU SUẤT (${statsPeriod === '7days' ? '7 ngày' : statsPeriod === '30days' ? '30 ngày' : 'Bộ lọc'}):\n`;
      report += `   - Tổng Doanh Thu: ${formatVND(statsSummary.totalRevenue)}\n`;
      report += `   - Tổng Chi Tiêu: ${formatVND(statsSummary.totalExpenses)}\n`;
      report += `   - Lợi Nhuận Ròng: ${formatVND(statsSummary.netProfit)}\n`;
      report += `   - Số lượng người tiếp cận (Views): ${statsSummary.totalViews.toLocaleString('vi-VN')} lượt\n`;
      report += `   - Hiệu suất up video: ${statsSummary.totalActualVideos}/${statsSummary.totalExpectedVideos} (${statsSummary.videoCompletionRate.toFixed(1)}%)\n`;
      report += `\n`;

      report += `==================================================\n`;
      report += `Hệ thống phân tích Kế Hoạch Kiếm Tiền Solopreneur.\n`;

      const filename = `bao_cao_kiem_tien_${new Date().toISOString().split('T')[0]}.txt`;
      await exportTextReport(accessToken, filename, report, 'text/plain');

      showToast(`Đã xuất báo cáo "${filename}" lên Google Drive thành công!`, 'success');
      setShowDriveExportConfirm(false);
    } catch (err: any) {
      console.error(err);
      showToast('Xuất báo cáo thất bại: ' + err.message, 'error');
    } finally {
      setIsDriveLoading(false);
    }
  };

  // Helper to format currency
  const formatVND = (value: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
  };

  // Ensure current selected date has an entry in dailyLogs, or initialize a default template
  const currentLog = useMemo(() => {
    if (!dailyLogs[selectedDate]) {
      // Build default platform metrics from the active platforms
      const defaultMetrics: PlatformDailyMetric[] = platforms.map(p => ({
        platformId: p.id,
        expectedVideos: p.defaultTargetVideos,
        actualVideos: 0,
        views: 0
      }));

      return {
        date: selectedDate,
        platformMetrics: defaultMetrics,
        sales: [],
        expenses: [],
        notes: ''
      };
    }
    
    // In case new platforms were added but don't exist in historical logs
    const existingLog = dailyLogs[selectedDate];
    const updatedMetrics = [...existingLog.platformMetrics];
    
    platforms.forEach(p => {
      const exists = updatedMetrics.some(m => m.platformId === p.id);
      if (!exists) {
        updatedMetrics.push({
          platformId: p.id,
          expectedVideos: p.defaultTargetVideos,
          actualVideos: 0,
          views: 0
        });
      }
    });

    return {
      ...existingLog,
      platformMetrics: updatedMetrics
    };
  }, [selectedDate, dailyLogs, platforms]);

  // Handle updating daily log fields
  const handleSaveDailyLog = (updatedLog: DailyLog) => {
    setDailyLogs(prev => ({
      ...prev,
      [updatedLog.date]: updatedLog
    }));
    showToast(`Đã lưu nhật ký & số liệu ngày ${updatedLog.date} thành công!`, 'success');
  };

  // Copy values from the previous day to make logging extremely quick
  const handleCopyFromPreviousDay = () => {
    const currentDateObj = new Date(selectedDate);
    currentDateObj.setDate(currentDateObj.getDate() - 1);
    const prevDateStr = currentDateObj.toISOString().split('T')[0];
    
    const prevLog = dailyLogs[prevDateStr];
    if (!prevLog) {
      showToast(`Không tìm thấy dữ liệu ngày hôm trước (${prevDateStr}) để sao chép!`, 'error');
      return;
    }

    // Create a copy but update date and set actuals/views to 0 if preferred, or copy actuals too
    // Let's copy the expected targets and platforms list as baseline
    const copiedMetrics = currentLog.platformMetrics.map(m => {
      const prevMetric = prevLog.platformMetrics.find(p => p.platformId === m.platformId);
      return {
        ...m,
        expectedVideos: prevMetric ? prevMetric.expectedVideos : m.expectedVideos,
        actualVideos: prevMetric ? prevMetric.actualVideos : 0,
        views: prevMetric ? prevMetric.views : 0
      };
    });

    const newLog: DailyLog = {
      ...currentLog,
      platformMetrics: copiedMetrics,
      sales: prevLog.sales.map(s => ({ ...s, id: `s-copy-${Math.random().toString(36).substr(2, 9)}` })),
      expenses: prevLog.expenses.map(e => ({ ...e, id: `e-copy-${Math.random().toString(36).substr(2, 9)}` })),
      notes: `Sao chép kế hoạch từ ngày ${prevDateStr}. ` + (prevLog.notes ? `Lưu ý cũ: ${prevLog.notes}` : '')
    };

    handleSaveDailyLog(newLog);
    showToast(`Đã sao chép cấu trúc & dữ liệu từ ngày ${prevDateStr}!`, 'success');
  };

  // FAST DATE SELECTORS
  const handlePrevDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate);
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleSetToday = () => {
    setSelectedDate('2026-07-08'); // Current system context time
  };

  // MONETIZATION CHANNEL ACTIONS
  const [newChannelName, setNewChannelName] = useState('');
  const [newChannelProduct, setNewChannelProduct] = useState('');
  const [newChannelPrice, setNewChannelPrice] = useState('');
  const [editingChannelId, setEditingChannelId] = useState<string | null>(null);

  const handleAddChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName || !newChannelProduct) {
      showToast('Vui lòng điền đầy đủ tên cách kiếm tiền và tên sản phẩm!', 'error');
      return;
    }
    const priceNum = parseFloat(newChannelPrice.replace(/[^0-9.-]+/g, '')) || 0;
    
    if (editingChannelId) {
      setChannels(prev => prev.map(c => c.id === editingChannelId ? {
        ...c,
        name: newChannelName,
        productName: newChannelProduct,
        price: priceNum
      } : c));
      showToast('Cập nhật cách kiếm tiền thành công!', 'success');
      setEditingChannelId(null);
    } else {
      const newChan: MonetizationChannel = {
        id: `ch-${Date.now()}`,
        name: newChannelName,
        productName: newChannelProduct,
        price: priceNum
      };
      setChannels(prev => [...prev, newChan]);
      showToast('Thêm cách kiếm tiền mới thành công!', 'success');
    }

    setNewChannelName('');
    setNewChannelProduct('');
    setNewChannelPrice('');
  };

  const handleEditChannel = (channel: MonetizationChannel) => {
    setEditingChannelId(channel.id);
    setNewChannelName(channel.name);
    setNewChannelProduct(channel.productName);
    setNewChannelPrice(channel.price.toString());
  };

  const handleDeleteChannel = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa kênh kiếm tiền này?')) {
      setChannels(prev => prev.filter(c => c.id !== id));
      showToast('Đã xóa kênh kiếm tiền!', 'success');
    }
  };

  // LEVERAGE ACTIONS
  const [newLeverageName, setNewLeverageName] = useState('');
  const [newLeverageType, setNewLeverageType] = useState('Công nghệ AI');
  const [newLeverageDesc, setNewLeverageDesc] = useState('');
  const [editingLeverageId, setEditingLeverageId] = useState<string | null>(null);

  const handleAddLeverage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLeverageName || !newLeverageDesc) {
      showToast('Vui lòng điền tên đòn bẩy và mô tả chi tiết!', 'error');
      return;
    }

    if (editingLeverageId) {
      setLeverages(prev => prev.map(l => l.id === editingLeverageId ? {
        ...l,
        name: newLeverageName,
        type: newLeverageType,
        description: newLeverageDesc
      } : l));
      showToast('Cập nhật đòn bẩy thành công!', 'success');
      setEditingLeverageId(null);
    } else {
      const newLev: Leverage = {
        id: `lev-${Date.now()}`,
        name: newLeverageName,
        type: newLeverageType,
        description: newLeverageDesc
      };
      setLeverages(prev => [...prev, newLev]);
      showToast('Thêm đòn bẩy mới thành công!', 'success');
    }

    setNewLeverageName('');
    setNewLeverageDesc('');
  };

  const handleEditLeverage = (leverage: Leverage) => {
    setEditingLeverageId(leverage.id);
    setNewLeverageName(leverage.name);
    setNewLeverageType(leverage.type);
    setNewLeverageDesc(leverage.description);
  };

  const handleDeleteLeverage = (id: string) => {
    if (confirm('Bạn có chắc chắn muốn xóa đòn bẩy này?')) {
      setLeverages(prev => prev.filter(l => l.id !== id));
      showToast('Đã xóa đòn bẩy thành công!', 'success');
    }
  };

  // CUSTOM PLATFORM ACTIONS
  const [newPlatformName, setNewPlatformName] = useState('');
  const [newPlatformDefaultTarget, setNewPlatformDefaultTarget] = useState(1);
  const [editingPlatformId, setEditingPlatformId] = useState<string | null>(null);

  const handleAddPlatform = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlatformName.trim()) {
      showToast('Vui lòng nhập tên mạng xã hội!', 'error');
      return;
    }

    if (editingPlatformId) {
      setPlatforms(prev => prev.map(p => p.id === editingPlatformId ? {
        ...p,
        name: newPlatformName,
        defaultTargetVideos: newPlatformDefaultTarget
      } : p));
      showToast('Cập nhật nền tảng thành công!', 'success');
      setEditingPlatformId(null);
    } else {
      const newPlat: SocialPlatform = {
        id: `plat-${Date.now()}`,
        name: newPlatformName,
        defaultTargetVideos: newPlatformDefaultTarget
      };
      setPlatforms(prev => [...prev, newPlat]);
      showToast('Thêm mạng xã hội mới thành công!', 'success');
    }

    setNewPlatformName('');
    setNewPlatformDefaultTarget(1);
  };

  const handleEditPlatform = (platform: SocialPlatform) => {
    setEditingPlatformId(platform.id);
    setNewPlatformName(platform.name);
    setNewPlatformDefaultTarget(platform.defaultTargetVideos);
  };

  const handleDeletePlatform = (id: string) => {
    if (confirm('Xóa mạng xã hội này sẽ ảnh hưởng đến các số liệu liên quan trong tương lai. Bạn chắc chắn chứ?')) {
      setPlatforms(prev => prev.filter(p => p.id !== id));
      showToast('Đã xóa nền tảng thành công!', 'success');
    }
  };

  // DAILY LOG DETAILED OPERATIONS
  // Manage sales item within currently selected log
  const [selectedChannelId, setSelectedChannelId] = useState(channels[0]?.id || '');
  const [saleQty, setSaleQty] = useState(1);
  const [customPrice, setCustomPrice] = useState<string>('');

  const handleAddSaleToLog = () => {
    const channel = channels.find(c => c.id === selectedChannelId);
    if (!channel) {
      showToast('Vui lòng chọn cách kiếm tiền hợp lệ!', 'error');
      return;
    }

    const priceToUse = customPrice ? parseFloat(customPrice) : channel.price;
    const newSale: SaleItem = {
      id: `s-${Date.now()}`,
      channelId: channel.id,
      productName: channel.productName || channel.name,
      quantity: saleQty,
      price: priceToUse
    };

    const updatedLog: DailyLog = {
      ...currentLog,
      sales: [...currentLog.sales, newSale]
    };
    handleSaveDailyLog(updatedLog);
    setSaleQty(1);
    setCustomPrice('');
  };

  const handleRemoveSaleFromLog = (saleId: string) => {
    const updatedLog: DailyLog = {
      ...currentLog,
      sales: currentLog.sales.filter(s => s.id !== saleId)
    };
    handleSaveDailyLog(updatedLog);
  };

  // Manage expense item within currently selected log
  const [expenseCategory, setExpenseCategory] = useState('Quảng cáo');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [expenseDesc, setExpenseDesc] = useState('');

  const handleAddExpenseToLog = () => {
    if (!expenseAmount || parseFloat(expenseAmount) <= 0) {
      showToast('Vui lòng điền số tiền hợp lệ!', 'error');
      return;
    }

    const newExpense: ExpenseItem = {
      id: `e-${Date.now()}`,
      category: expenseCategory,
      amount: parseFloat(expenseAmount),
      description: expenseDesc || 'Chi tiêu không tên'
    };

    const updatedLog: DailyLog = {
      ...currentLog,
      expenses: [...currentLog.expenses, newExpense]
    };
    handleSaveDailyLog(updatedLog);
    setExpenseAmount('');
    setExpenseDesc('');
  };

  const handleRemoveExpenseFromLog = (expenseId: string) => {
    const updatedLog: DailyLog = {
      ...currentLog,
      expenses: currentLog.expenses.filter(e => e.id !== expenseId)
    };
    handleSaveDailyLog(updatedLog);
  };

  // Update Platform Metrics
  const handlePlatformMetricChange = (platformId: string, field: 'expectedVideos' | 'actualVideos' | 'views', value: number) => {
    const updatedMetrics = currentLog.platformMetrics.map(m => {
      if (m.platformId === platformId) {
        return { ...m, [field]: value };
      }
      return m;
    });

    const updatedLog: DailyLog = {
      ...currentLog,
      platformMetrics: updatedMetrics
    };
    
    // Save to dailyLogs
    setDailyLogs(prev => ({
      ...prev,
      [selectedDate]: updatedLog
    }));
  };

  // Update notes
  const handleNotesChange = (text: string) => {
    const updatedLog: DailyLog = {
      ...currentLog,
      notes: text
    };
    setDailyLogs(prev => ({
      ...prev,
      [selectedDate]: updatedLog
    }));
  };

  // STATS & CALCULATIONS
  // Generate list of dates to render/filter based on statsPeriod
  const filteredLogsList = useMemo(() => {
    const allLogs = (Object.values(dailyLogs) as DailyLog[]).sort((a, b) => a.date.localeCompare(b.date));
    if (allLogs.length === 0) return [];

    const todayDate = new Date('2026-07-08'); // context today

    return allLogs.filter(log => {
      const logDate = new Date(log.date);
      const diffTime = todayDate.getTime() - logDate.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (statsPeriod === '7days') {
        return diffDays >= 0 && diffDays <= 7;
      } else if (statsPeriod === '30days') {
        return diffDays >= 0 && diffDays <= 30;
      } else if (statsPeriod === 'month') {
        // Current month: 07/2026
        return logDate.getMonth() === todayDate.getMonth() && logDate.getFullYear() === todayDate.getFullYear();
      } else if (statsPeriod === 'year') {
        return logDate.getFullYear() === todayDate.getFullYear();
      }
      return true; // 'all'
    });
  }, [dailyLogs, statsPeriod]);

  // Aggregate stats based on selected period and specific source filters
  const statsSummary = useMemo(() => {
    let totalRevenue = 0;
    let totalExpenses = 0;
    let totalViews = 0;
    let totalExpectedVideos = 0;
    let totalActualVideos = 0;
    
    // Track video upload efficiency per platform
    const platformStats: Record<string, { expected: number; actual: number; views: number }> = {};
    platforms.forEach(p => {
      platformStats[p.id] = { expected: 0, actual: 0, views: 0 };
    });

    // Track product sales
    const productSalesTracker: Record<string, { quantity: number; revenue: number; channelName: string }> = {};
    channels.forEach(c => {
      productSalesTracker[c.id] = { quantity: 0, revenue: 0, channelName: c.name };
    });

    filteredLogsList.forEach(log => {
      // Calculate revenue
      log.sales.forEach(s => {
        // Filter by channel if selected
        if (selectedStatsChannelId !== 'all' && s.channelId !== selectedStatsChannelId) {
          return;
        }
        const itemRev = s.quantity * s.price;
        totalRevenue += itemRev;
        if (productSalesTracker[s.channelId]) {
          productSalesTracker[s.channelId].quantity += s.quantity;
          productSalesTracker[s.channelId].revenue += itemRev;
        } else {
          // Fallback if channel was deleted or modified
          productSalesTracker[s.channelId] = {
            quantity: s.quantity,
            revenue: itemRev,
            channelName: s.productName || 'Khác'
          };
        }
      });

      // Calculate expenses (only count if no specific channel/platform is filtered, as expenses are general)
      if (selectedStatsChannelId === 'all' && selectedStatsPlatformId === 'all') {
        log.expenses.forEach(e => {
          totalExpenses += e.amount;
        });
      }

      // Calculate video metrics
      log.platformMetrics.forEach(m => {
        // Filter by platform if selected
        if (selectedStatsPlatformId !== 'all' && m.platformId !== selectedStatsPlatformId) {
          return;
        }
        totalExpectedVideos += m.expectedVideos;
        totalActualVideos += m.actualVideos;
        totalViews += m.views;

        if (platformStats[m.platformId]) {
          platformStats[m.platformId].expected += m.expectedVideos;
          platformStats[m.platformId].actual += m.actualVideos;
          platformStats[m.platformId].views += m.views;
        }
      });
    });

    const netProfit = totalRevenue - totalExpenses;
    const videoCompletionRate = totalExpectedVideos > 0 ? (totalActualVideos / totalExpectedVideos) * 100 : 0;

    return {
      totalRevenue,
      totalExpenses,
      netProfit,
      totalViews,
      totalExpectedVideos,
      totalActualVideos,
      videoCompletionRate,
      platformStats,
      productSales: Object.entries(productSalesTracker)
        .map(([channelId, data]) => ({ channelId, ...data }))
        .filter(p => p.quantity > 0 || p.revenue !== 0)
    };
  }, [filteredLogsList, platforms, channels, selectedStatsChannelId, selectedStatsPlatformId]);

  // Transform filtered logs for Recharts visualizers supporting channel & platform filters
  const chartData = useMemo(() => {
    return filteredLogsList.map(log => {
      // Filter sales by channel
      const filteredSales = selectedStatsChannelId === 'all'
        ? log.sales
        : log.sales.filter(s => s.channelId === selectedStatsChannelId);
      
      const revenue = filteredSales.reduce((sum, s) => sum + (s.quantity * s.price), 0);
      
      // Expenses are general, so they are only displayed on full view
      const expense = (selectedStatsChannelId === 'all' && selectedStatsPlatformId === 'all')
        ? log.expenses.reduce((sum, e) => sum + e.amount, 0)
        : 0;

      // Filter platform metrics by platform
      const filteredMetrics = selectedStatsPlatformId === 'all'
        ? log.platformMetrics
        : log.platformMetrics.filter(m => m.platformId === selectedStatsPlatformId);

      const views = filteredMetrics.reduce((sum, m) => sum + m.views, 0);
      const expectedVids = filteredMetrics.reduce((sum, m) => sum + m.expectedVideos, 0);
      const actualVids = filteredMetrics.reduce((sum, m) => sum + m.actualVideos, 0);

      // Extract raw day format like "08/07"
      const dateParts = log.date.split('-');
      const shortDate = dateParts.length === 3 ? `${dateParts[2]}/${dateParts[1]}` : log.date;

      return {
        dateLabel: shortDate,
        fullDate: log.date,
        'Doanh thu': revenue,
        'Chi tiêu': expense,
        'Lợi nhuận': revenue - expense,
        'Lượt xem (Views)': views,
        'Kế hoạch video': expectedVids,
        'Thực tế video': actualVids
      };
    });
  }, [filteredLogsList, selectedStatsChannelId, selectedStatsPlatformId]);

  // Export state to JSON file
  const handleExportData = () => {
    const dataStr = JSON.stringify({ channels, leverages, platforms, dailyLogs }, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = `ke-hoach-kiem-tien-export-${selectedDate}.json`;
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
    showToast('Đã xuất file lưu trữ JSON thành công!', 'success');
  };

  // Import state from JSON file
  const handleImportData = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], "UTF-8");
      fileReader.onload = (event) => {
        try {
          const parsed = JSON.parse(event.target?.result as string);
          if (parsed.channels && parsed.leverages && parsed.platforms && parsed.dailyLogs) {
            setChannels(parsed.channels);
            setLeverages(parsed.leverages);
            setPlatforms(parsed.platforms);
            setDailyLogs(parsed.dailyLogs);
            showToast('Đã nhập dữ liệu từ file thành công!', 'success');
          } else {
            showToast('Định dạng file không đúng cấu trúc ứng dụng!', 'error');
          }
        } catch (err) {
          showToast('Không thể đọc file JSON này!', 'error');
        }
      };
    }
  };

  // Preset quick fill values for new channels
  const handleApplyPresetChannel = (name: string, prod: string, price: number) => {
    setNewChannelName(name);
    setNewChannelProduct(prod);
    setNewChannelPrice(price.toString());
  };

  const handleApplyPresetLeverage = (name: string, type: string, desc: string) => {
    setNewLeverageName(name);
    setNewLeverageType(type);
    setNewLeverageDesc(desc);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans antialiased pb-12" id="app_root_container">
      {/* Toast Alert Notification */}
      {toast && (
        <div 
          id="toast_notification"
          className={`fixed top-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border animate-bounce ${
            toast.type === 'success' 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600" />
          )}
          <span className="text-sm font-medium">{toast.message}</span>
          <button onClick={() => setToast(null)} className="ml-1 p-0.5 hover:bg-slate-200/50 rounded">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Hero Header Area */}
      <header className="bg-slate-900 text-white border-b border-slate-800 py-6 px-4 md:px-8 shadow-md" id="app_header">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-3">
              <div className="p-2 bg-indigo-600 rounded-lg text-white">
                <Coins className="w-6 h-6" />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight bg-gradient-to-r from-white via-slate-200 to-indigo-300 bg-clip-text text-transparent">
                Kế hoạch Kiếm tiền & Theo dõi Chi tiêu
              </h1>
            </div>
            <p className="text-xs text-slate-400 mt-1 font-medium">
              Thiết lập kênh kiếm tiền • Quản lý đòn bẩy • Lên kế hoạch video đa nền tảng • Quản lý tiến độ tài chính
            </p>
          </div>

          {/* Backup Action buttons */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Google Drive Status Section */}
            {user ? (
              <div className="flex items-center gap-1.5 bg-slate-800 text-xs px-2.5 py-1.5 rounded-lg border border-indigo-500/50" id="google_drive_connected_badge">
                {user.photoURL ? (
                  <img src={user.photoURL} alt={user.displayName || 'Google User'} className="w-4 h-4 rounded-full" referrerPolicy="no-referrer" />
                ) : (
                  <Cloud className="w-3.5 h-3.5 text-indigo-400" />
                )}
                <span className="text-slate-300 max-w-[120px] truncate font-medium" title={user.displayName || ''}>
                  {user.displayName || 'Đã kết nối'}
                </span>
                <div className="h-3 w-px bg-slate-700 mx-1" />
                
                {/* Save Backup to Drive */}
                <button
                  onClick={() => setShowDriveBackupConfirm(true)}
                  className="p-1 hover:text-white text-indigo-400 rounded hover:bg-slate-700 transition"
                  title="Lưu bản sao đồng bộ lên Google Drive"
                >
                  <Save className="w-3.5 h-3.5" />
                </button>

                {/* Manage backups / restore */}
                <button
                  onClick={() => {
                    fetchDriveFiles(accessToken || '');
                    setShowDriveModal(true);
                  }}
                  className="p-1 hover:text-white text-indigo-400 rounded hover:bg-slate-700 transition"
                  title="Xem các bản sao lưu trên Google Drive"
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                </button>

                {/* Export Report to Drive */}
                <button
                  onClick={() => setShowDriveExportConfirm(true)}
                  className="p-1 hover:text-white text-indigo-400 rounded hover:bg-slate-700 transition"
                  title="Xuất báo cáo tài chính lên Google Drive"
                >
                  <FileText className="w-3.5 h-3.5" />
                </button>

                {/* Logout Drive */}
                <button
                  onClick={handleGoogleLogout}
                  className="p-1 hover:text-rose-400 text-slate-400 rounded hover:bg-slate-700 transition"
                  title="Đăng xuất Google Drive"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                id="btn_google_signin"
                onClick={handleGoogleLogin}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-xs text-white rounded-lg transition font-bold shadow-sm"
                title="Đăng nhập tài khoản Google để sao lưu & đồng bộ dữ liệu"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>Kết nối Google Drive</span>
              </button>
            )}

            <button
              id="btn_export_json"
              onClick={handleExportData}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded-lg border border-slate-700 transition"
              title="Xuất dữ liệu cấu hình và nhật ký ra file JSON"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Xuất JSON</span>
            </button>
            <label
              id="label_import_json"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 rounded-lg border border-slate-700 cursor-pointer transition"
              title="Nhập dữ liệu từ file backup JSON cũ"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Nhập JSON</span>
              <input type="file" accept=".json" onChange={handleImportData} className="hidden" />
            </label>
            <button
              id="btn_reset_default"
              onClick={() => {
                if (confirm('Bạn có muốn đặt lại toàn bộ dữ liệu mẫu ban đầu? Những gì bạn đã nhập sẽ bị ghi đè.')) {
                  setChannels(INITIAL_CHANNELS);
                  setLeverages(INITIAL_LEVERAGES);
                  setPlatforms(INITIAL_PLATFORMS);
                  setDailyLogs(INITIAL_DAILY_LOGS);
                  showToast('Đã khôi phục dữ liệu mẫu thành công!', 'success');
                }
              }}
              className="flex items-center justify-center p-1.5 bg-slate-800 hover:bg-rose-900 hover:text-white text-slate-400 rounded-lg border border-slate-700 transition"
              title="Khôi phục dữ liệu gốc"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main KPI Bar */}
      <section className="bg-white border-b border-slate-200 py-4 px-4 md:px-8" id="kpi_overview_bar">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100" id="kpi_revenue">
            <span className="text-xs text-slate-500 block uppercase tracking-wider font-semibold">Tổng doanh thu ({statsPeriod === '7days' ? '7 ngày' : statsPeriod === '30days' ? '30 ngày' : 'Bộ lọc'})</span>
            <div className="text-lg md:text-xl font-bold text-slate-900 mt-1 flex items-center gap-1">
              <span className="text-emerald-600"><ArrowUpRight className="w-4 h-4 inline" /></span>
              {formatVND(statsSummary.totalRevenue)}
            </div>
          </div>
          
          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100" id="kpi_expenses">
            <span className="text-xs text-slate-500 block uppercase tracking-wider font-semibold">Tổng chi tiêu</span>
            <div className="text-lg md:text-xl font-bold text-slate-900 mt-1 flex items-center gap-1">
              <span className="text-rose-600"><ArrowDownRight className="w-4 h-4 inline" /></span>
              {formatVND(statsSummary.totalExpenses)}
            </div>
          </div>

          <div className={`p-3 rounded-xl border ${statsSummary.netProfit >= 0 ? 'bg-emerald-50/50 border-emerald-100' : 'bg-rose-50/50 border-rose-100'}`} id="kpi_net_profit">
            <span className="text-xs text-slate-500 block uppercase tracking-wider font-semibold">Lợi nhuận ròng</span>
            <div className={`text-lg md:text-xl font-bold mt-1 ${statsSummary.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {formatVND(statsSummary.netProfit)}
            </div>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100" id="kpi_views">
            <span className="text-xs text-slate-500 block uppercase tracking-wider font-semibold">Khách hàng tiếp cận</span>
            <div className="text-lg md:text-xl font-bold text-indigo-700 mt-1">
              {statsSummary.totalViews.toLocaleString('vi-VN')} <span className="text-xs text-slate-400 font-normal">views</span>
            </div>
          </div>

          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 col-span-2 md:col-span-1" id="kpi_video_efficiency">
            <span className="text-xs text-slate-500 block uppercase tracking-wider font-semibold">Hiệu suất up video</span>
            <div className="text-lg md:text-xl font-bold text-slate-900 mt-1 flex items-baseline gap-2">
              <span className="text-indigo-600">{statsSummary.totalActualVideos}/{statsSummary.totalExpectedVideos}</span>
              <span className="text-xs text-slate-500 font-normal">({statsSummary.videoCompletionRate.toFixed(0)}%)</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Tabs Navigation */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-6">
        <div className="flex border-b border-slate-200 bg-white p-1 rounded-xl shadow-sm">
          <button
            id="tab_dashboard"
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-semibold text-sm transition ${
              activeTab === 'dashboard'
                ? 'bg-slate-900 text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>Thống Kê Tăng Trưởng</span>
          </button>
          
          <button
            id="tab_daily"
            onClick={() => setActiveTab('daily')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-semibold text-sm transition ${
              activeTab === 'daily'
                ? 'bg-slate-900 text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>Tiến Độ Hàng Ngày ({selectedDate})</span>
          </button>

          <button
            id="tab_setup"
            onClick={() => setActiveTab('setup')}
            className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-semibold text-sm transition ${
              activeTab === 'setup'
                ? 'bg-slate-900 text-white shadow'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Scale className="w-4 h-4" />
            <span>Thiết Lập Biến Số & Phễu</span>
          </button>
        </div>
      </div>

      {/* Active Tab View */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 mt-6">
        
        {/* ==================== TAB 1: DASHBOARD & STATS ==================== */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6" id="dashboard_tab_view">
            
            {/* Filter control */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
                <div>
                  <h3 className="font-bold text-slate-800 text-base">Phạm vi báo cáo</h3>
                  <p className="text-xs text-slate-500">Xem tốc độ tăng trưởng, hiệu suất video và cân đối doanh thu chi tiêu</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                  <button
                    id="period_7days"
                    onClick={() => setStatsPeriod('7days')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                      statsPeriod === '7days' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    7 ngày qua
                  </button>
                  <button
                    id="period_30days"
                    onClick={() => setStatsPeriod('30days')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                      statsPeriod === '30days' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    30 ngày qua
                  </button>
                  <button
                    id="period_month"
                    onClick={() => setStatsPeriod('month')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                      statsPeriod === 'month' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Tháng này (T7/2026)
                  </button>
                  <button
                    id="period_year"
                    onClick={() => setStatsPeriod('year')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                      statsPeriod === 'year' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Năm nay (2026)
                  </button>
                  <button
                    id="period_all"
                    onClick={() => setStatsPeriod('all')}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                      statsPeriod === 'all' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Tất cả
                  </button>
                </div>
              </div>

              {/* Advanced Source Filters */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Channel Filter */}
                <div className="space-y-1.5">
                  <label htmlFor="filter_channel" className="text-xs font-bold text-slate-600 block flex items-center gap-1">
                    <span>💵 Lọc theo Kênh kiếm tiền (Nguồn thu):</span>
                  </label>
                  <select
                    id="filter_channel"
                    value={selectedStatsChannelId}
                    onChange={(e) => setSelectedStatsChannelId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 text-slate-800 text-xs rounded-xl py-2 px-3 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-bold"
                  >
                    <option value="all">🎯 Tất cả các kênh (Tổng quan tài chính)</option>
                    {channels.map(c => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.productName})
                      </option>
                    ))}
                  </select>
                </div>

                {/* Platform Filter */}
                <div className="space-y-1.5">
                  <label htmlFor="filter_platform" className="text-xs font-bold text-slate-600 block flex items-center gap-1">
                    <span>🎬 Lọc theo Nền tảng mạng xã hội:</span>
                  </label>
                  <select
                    id="filter_platform"
                    value={selectedStatsPlatformId}
                    onChange={(e) => setSelectedStatsPlatformId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-250 text-slate-800 text-xs rounded-xl py-2 px-3 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500 font-bold"
                  >
                    <option value="all">📱 Tất cả nền tảng (Tổng quan lượt xem & up video)</option>
                    {platforms.map(p => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Active Filter Pill Information Banner */}
              {(selectedStatsChannelId !== 'all' || selectedStatsPlatformId !== 'all') && (
                <div className="bg-indigo-50/70 border border-indigo-100 rounded-xl p-3 flex items-start gap-2.5 text-xs text-indigo-900 transition-all">
                  <Info className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <span className="font-extrabold block mb-1">Chế độ xem đã lọc nguồn dữ liệu:</span>
                    <ul className="list-disc pl-4 space-y-0.5">
                      {selectedStatsChannelId !== 'all' && (
                        <li>
                          Đang xem kênh: <strong className="text-indigo-950 font-extrabold">"{channels.find(c => c.id === selectedStatsChannelId)?.name}"</strong>. (Doanh thu và giao dịch đã được lọc chỉ thuộc kênh này. Chi tiêu tổng thể không trực thuộc được điều chỉnh về 0).
                        </li>
                      )}
                      {selectedStatsPlatformId !== 'all' && (
                        <li>
                          Đang xem nền tảng: <strong className="text-indigo-950 font-extrabold">"{platforms.find(p => p.id === selectedStatsPlatformId)?.name}"</strong>. (Số lượt tiếp cận và chỉ số đăng tải video được lọc chỉ tính riêng cho nền tảng này).
                        </li>
                      )}
                    </ul>
                    <button
                      onClick={() => {
                        setSelectedStatsChannelId('all');
                        setSelectedStatsPlatformId('all');
                      }}
                      className="mt-2 text-xs font-extrabold text-indigo-600 hover:text-indigo-800 underline flex items-center gap-1"
                    >
                      <span>🔄 Xóa toàn bộ bộ lọc để hiển thị tổng quan</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Empty State Banner */}
            {chartData.length === 0 && (
              <div className="bg-amber-50 border border-amber-200 text-amber-900 p-6 rounded-2xl flex flex-col items-center text-center gap-3">
                <AlertCircle className="w-8 h-8 text-amber-600" />
                <div>
                  <h4 className="font-bold text-lg">Chưa có dữ liệu nhật ký cho khoảng thời gian này</h4>
                  <p className="text-sm mt-1">Vui lòng chuyển qua tab <strong>Tiến độ Hàng ngày</strong> để điền kế hoạch và kết quả up video, doanh thu bán hàng, chi tiêu cho ngày được chọn.</p>
                </div>
              </div>
            )}

            {chartData.length > 0 && (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                
                {/* Chart 1: Doanh thu vs Chi tiêu */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm" id="chart_card_finance">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">Biểu đồ Tài chính</h4>
                      <p className="text-xs text-slate-500">So sánh Doanh thu, Chi tiêu & Lợi nhuận ròng hàng ngày</p>
                    </div>
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-semibold">Đơn vị: VND</span>
                  </div>
                  
                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                          </linearGradient>
                          <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="dateLabel" tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                        <YAxis tickFormatter={(v) => `${(v/1000000).toFixed(1)}M`} tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                        <Tooltip formatter={(value: any) => [formatVND(Number(value)), '']} labelStyle={{ fontWeight: 'bold', color: '#1e293b' }} />
                        <Legend wrapperStyle={{ fontSize: 12, pt: 10 }} />
                        <Area type="monotone" dataKey="Doanh thu" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#colorRevenue)" />
                        <Area type="monotone" dataKey="Chi tiêu" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorExpense)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 2: Tốc độ Tăng trưởng Tiếp cận (Views) */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm" id="chart_card_views">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">Tốc độ Tăng trưởng Tiếp cận (Views)</h4>
                      <p className="text-xs text-slate-500">Tổng số lượt tiếp cận (view) thu hút từ toàn bộ video đăng tải</p>
                    </div>
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-semibold">Đơn vị: Lượt xem</span>
                  </div>

                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#6366f1" stopOpacity={0.2}/>
                            <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="dateLabel" tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                        <YAxis tickFormatter={(v) => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v} tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                        <Tooltip formatter={(value: any) => [`${value.toLocaleString('vi-VN')} views`, 'Lượt xem']} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Area type="monotone" dataKey="Lượt xem (Views)" stroke="#6366f1" strokeWidth={3} fillOpacity={1} fill="url(#colorViews)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Chart 3: Hiệu suất Đăng tải Video (Kế hoạch vs Thực tế) */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm" id="chart_card_videos">
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">Chỉ số Hiệu suất Đăng tải</h4>
                      <p className="text-xs text-slate-500">Kế hoạch đăng tải (dự kiến) so với số lượng thực tế đã đăng</p>
                    </div>
                    <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-1 rounded font-semibold">Đơn vị: Video</span>
                  </div>

                  <div className="h-72 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="dateLabel" tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                        <YAxis tick={{ fontSize: 11, fill: '#64748b' }} stroke="#cbd5e1" />
                        <Tooltip formatter={(value: any) => [`${value} video`, '']} />
                        <Legend wrapperStyle={{ fontSize: 12 }} />
                        <Bar dataKey="Kế hoạch video" fill="#cbd5e1" radius={[4, 4, 0, 0]} maxBarSize={25} />
                        <Bar dataKey="Thực tế video" fill="#4f46e5" radius={[4, 4, 0, 0]} maxBarSize={25} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Grid 4: Hiệu suất Chi tiết từng Nền tảng Mạng xã hội */}
                <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between" id="platform_performance_details">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Tổng quan theo Nền tảng</h4>
                    <p className="text-xs text-slate-500 mb-4">Phân tích hiệu năng phân phối và lượt xem thu được từ các kênh</p>
                    
                    <div className="space-y-4">
                      {platforms.map(p => {
                        const platStat = statsSummary.platformStats[p.id] || { expected: 0, actual: 0, views: 0 };
                        const completionRate = platStat.expected > 0 ? (platStat.actual / platStat.expected) * 100 : 0;
                        const avgViews = platStat.actual > 0 ? Math.round(platStat.views / platStat.actual) : 0;
                        
                        return (
                          <div key={p.id} className="border-b border-slate-100 pb-3 last:border-0 last:pb-0">
                            <div className="flex justify-between items-center text-sm mb-1.5">
                              <span className="font-bold text-slate-800">{p.name}</span>
                              <span className="text-xs text-slate-500 font-medium">
                                Đã up: <strong className="text-slate-800">{platStat.actual}</strong>/{platStat.expected} video
                              </span>
                            </div>
                            
                            <div className="w-full bg-slate-100 rounded-full h-2 mb-2">
                              <div 
                                className={`h-2 rounded-full ${completionRate >= 100 ? 'bg-emerald-500' : completionRate >= 50 ? 'bg-indigo-500' : 'bg-amber-500'}`}
                                style={{ width: `${Math.min(100, completionRate)}%` }}
                              ></div>
                            </div>

                            <div className="flex justify-between items-center text-xs text-slate-500">
                              <span>Tỷ lệ hoàn thành: <strong className="text-slate-700">{completionRate.toFixed(0)}%</strong></span>
                              <span>Tổng views: <strong className="text-indigo-600">{platStat.views.toLocaleString('vi-VN')}</strong> (TB ~{avgViews.toLocaleString('vi-VN')}/video)</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {platforms.length === 0 && (
                    <p className="text-xs text-slate-400 italic py-4 text-center">Chưa cấu hình nền tảng nào. Hãy qua tab Thiết lập để thêm nền tảng mới.</p>
                  )}
                </div>

              </div>
            )}

            {/* Bottom Summary tables: Products sold list & Chi tiêu chi tiết */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Product sales breakdown */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm lg:col-span-2" id="sales_revenue_breakdown">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Thống kê Sản phẩm đã bán</h4>
                    <p className="text-xs text-slate-500">Tên, số lượng và tổng doanh số đóng góp từ từng nguồn sản phẩm</p>
                  </div>
                  <span className="p-1.5 bg-emerald-50 rounded-lg text-emerald-600">
                    <ShoppingBag className="w-4 h-4" />
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-medium">
                        <th className="py-2.5 font-semibold">Tên sản phẩm / Kênh kiếm tiền</th>
                        <th className="py-2.5 font-semibold text-right">Số lượng bán</th>
                        <th className="py-2.5 font-semibold text-right">Tổng doanh số</th>
                        <th className="py-2.5 font-semibold text-right">Tỷ trọng</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {statsSummary.productSales.map((product) => {
                        const pct = statsSummary.totalRevenue > 0 ? (product.revenue / statsSummary.totalRevenue) * 100 : 0;
                        return (
                          <tr key={product.channelId} className="hover:bg-slate-50/50 transition">
                            <td className="py-3">
                              <span className="font-bold text-slate-800 block">{product.productName}</span>
                              <span className="text-xs text-slate-400">{product.channelName}</span>
                            </td>
                            <td className="py-3 text-right font-medium text-slate-700">
                              {product.quantity.toLocaleString('vi-VN')}
                            </td>
                            <td className="py-3 text-right font-bold text-slate-900">
                              {formatVND(product.revenue)}
                            </td>
                            <td className="py-3 text-right">
                              <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-medium">
                                {pct.toFixed(1)}%
                              </span>
                            </td>
                          </tr>
                        );
                      })}

                      {statsSummary.productSales.length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-8 text-center text-slate-400 italic">
                            Chưa có dữ liệu giao dịch sản phẩm nào được ghi nhận.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Expense Category Breakdown */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm" id="expense_category_breakdown">
                <div className="flex justify-between items-center mb-4">
                  <div>
                    <h4 className="font-bold text-slate-800 text-sm">Danh mục Chi tiêu</h4>
                    <p className="text-xs text-slate-500">Phân tích dòng tiền chi tiêu hỗ trợ công việc</p>
                  </div>
                  <span className="p-1.5 bg-rose-50 rounded-lg text-rose-600">
                    <Wallet className="w-4 h-4" />
                  </span>
                </div>

                <div className="space-y-4">
                  {(() => {
                    const categories = ['Quảng cáo', 'Phần mềm', 'Nhân sự', 'Sinh hoạt', 'Khác'];
                    const expenseByCat: Record<string, number> = {};
                    categories.forEach(c => expenseByCat[c] = 0);

                    filteredLogsList.forEach(log => {
                      log.expenses.forEach(e => {
                        const cat = categories.includes(e.category) ? e.category : 'Khác';
                        expenseByCat[cat] = (expenseByCat[cat] || 0) + e.amount;
                      });
                    });

                    return categories.map(cat => {
                      const amount = expenseByCat[cat];
                      const pct = statsSummary.totalExpenses > 0 ? (amount / statsSummary.totalExpenses) * 100 : 0;
                      
                      return (
                        <div key={cat} className="flex flex-col">
                          <div className="flex justify-between text-sm mb-1">
                            <span className="font-semibold text-slate-700">{cat}</span>
                            <span className="font-bold text-slate-900">{formatVND(amount)}</span>
                          </div>
                          <div className="w-full bg-slate-100 h-1.5 rounded-full">
                            <div 
                              className="bg-rose-500 h-1.5 rounded-full" 
                              style={{ width: `${pct}%` }}
                            ></div>
                          </div>
                          <span className="text-right text-[10px] text-slate-400 mt-0.5">{pct.toFixed(1)}% ngân sách chi</span>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>

            </div>

          </div>
        )}

        {/* ==================== TAB 2: DAILY PROGRESS LOGGER ==================== */}
        {activeTab === 'daily' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="daily_log_tab_view">
            
            {/* Left controller: Date Selection & Platform Video Plans (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              {/* Date selection bar */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
                  <div>
                    <span className="text-xs font-semibold text-indigo-600 uppercase tracking-widest block">Chọn ngày làm việc</span>
                    <h3 className="font-bold text-slate-950 text-lg mt-0.5">Nhập kế hoạch & Kết quả</h3>
                  </div>
                  
                  <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
                    <button
                      id="btn_prev_day"
                      onClick={handlePrevDay}
                      className="p-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded-lg shadow-sm transition border border-slate-200"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    
                    <input
                      id="input_log_date"
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="px-3 py-1 bg-transparent border-0 text-sm font-bold text-slate-800 focus:outline-none text-center"
                    />

                    <button
                      id="btn_next_day"
                      onClick={handleNextDay}
                      className="p-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded-lg shadow-sm transition border border-slate-200"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-slate-100">
                  <button
                    id="btn_set_today"
                    onClick={handleSetToday}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition"
                  >
                    Hôm nay (08/07)
                  </button>
                  <button
                    id="btn_copy_prev"
                    onClick={handleCopyFromPreviousDay}
                    className="px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg text-xs transition flex items-center gap-1.5 ml-auto"
                    title="Sao chép kịch bản up video/doanh thu từ ngày hôm trước để điền nhanh"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Nhân bản dữ liệu ngày trước</span>
                  </button>
                </div>
              </div>

              {/* Grid of Platforms - enter planned & actual videos & views */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <h4 className="font-bold text-slate-800 text-base">1. Kế hoạch & Thực tế Video ({selectedDate})</h4>
                  <p className="text-xs text-slate-500 mt-1">Cập nhật số video dự kiến up, số video thực tế đã đăng và lượt view nhận được hôm nay.</p>
                </div>

                {platforms.length === 0 ? (
                  <div className="p-6 bg-slate-50 rounded-xl text-center border border-dashed border-slate-200">
                    <p className="text-sm text-slate-500 italic">Chưa có mạng xã hội nào được định cấu hình.</p>
                    <button 
                      onClick={() => setActiveTab('setup')}
                      className="mt-2 text-xs text-indigo-600 font-bold hover:underline inline-flex items-center gap-1"
                    >
                      <Plus className="w-3 h-3" /> Thêm nền tảng ngay
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {currentLog.platformMetrics.map(metric => {
                      const platform = platforms.find(p => p.id === metric.platformId);
                      if (!platform) return null;

                      return (
                        <div key={metric.platformId} className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div className="min-w-[140px]">
                            <span className="font-bold text-slate-900 block text-sm">{platform.name}</span>
                            <span className="text-[11px] text-slate-500 font-medium">Mặc định: {platform.defaultTargetVideos} video/ngày</span>
                          </div>

                          <div className="grid grid-cols-3 gap-2 flex-1 max-w-lg">
                            {/* Target Planned Input */}
                            <div>
                              <label className="text-[10px] text-slate-500 block mb-1 font-semibold">Dự kiến up</label>
                              <div className="flex items-center bg-white border border-slate-200 rounded-lg px-2">
                                <input
                                  type="number"
                                  min="0"
                                  value={metric.expectedVideos}
                                  onChange={(e) => handlePlatformMetricChange(metric.platformId, 'expectedVideos', parseInt(e.target.value) || 0)}
                                  className="w-full text-center text-sm font-semibold text-slate-800 py-1.5 focus:outline-none"
                                />
                              </div>
                            </div>

                            {/* Actual Videos Input */}
                            <div>
                              <label className="text-[10px] text-slate-500 block mb-1 font-semibold">Thực tế up</label>
                              <div className="flex items-center bg-white border border-slate-200 rounded-lg px-2">
                                <input
                                  type="number"
                                  min="0"
                                  value={metric.actualVideos}
                                  onChange={(e) => handlePlatformMetricChange(metric.platformId, 'actualVideos', parseInt(e.target.value) || 0)}
                                  className="w-full text-center text-sm font-semibold text-slate-800 py-1.5 focus:outline-none"
                                />
                              </div>
                            </div>

                            {/* Views achieved Input */}
                            <div>
                              <label className="text-[10px] text-slate-500 block mb-1 font-semibold">Số view thực tế</label>
                              <div className="flex items-center bg-white border border-slate-200 rounded-lg px-2">
                                <input
                                  type="number"
                                  min="0"
                                  placeholder="0"
                                  value={metric.views || ''}
                                  onChange={(e) => handlePlatformMetricChange(metric.platformId, 'views', parseInt(e.target.value) || 0)}
                                  className="w-full text-right text-sm font-bold text-indigo-700 py-1.5 focus:outline-none"
                                />
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Notes & Diary in selectedDate */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                <h4 className="font-bold text-slate-800 text-sm">Ghi chú & Ghi chép tiến trình ngày ({selectedDate})</h4>
                <textarea
                  value={currentLog.notes || ''}
                  onChange={(e) => handleNotesChange(e.target.value)}
                  placeholder="Nhập ghi chép, cảm xúc, phân tích hành vi của người xem hoặc các việc cần cải thiện ngày hôm nay..."
                  className="w-full h-24 p-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-1 focus:ring-slate-500 resize-none text-slate-700 font-medium"
                ></textarea>
                <div className="flex justify-end">
                  <button
                    onClick={() => {
                      // Save whole log
                      handleSaveDailyLog(currentLog);
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Lưu toàn bộ thay đổi ngày {selectedDate}
                  </button>
                </div>
              </div>

            </div>

            {/* Right controller: Sales Tracker & Daily Expenses (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Sales Tracker */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4" id="daily_sales_section">
                <div>
                  <h4 className="font-bold text-slate-800 text-base">2. Sản phẩm & Doanh số bán ra</h4>
                  <p className="text-xs text-slate-500 mt-1">Ghi nhận sản phẩm và cách thức kiếm tiền đã kích hoạt hôm nay.</p>
                </div>

                {channels.length === 0 ? (
                  <div className="p-4 bg-amber-50 rounded-lg text-amber-800 text-xs flex items-start gap-2">
                    <Info className="w-4 h-4 shrink-0" />
                    <span>Bạn chưa tạo cách kiếm tiền nào trong danh sách. Hãy sang tab <strong>Thiết lập</strong> để cấu hình sản phẩm cùng mức giá mẫu.</span>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Add sale sub-form */}
                    <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-3 text-xs">
                      <div className="grid grid-cols-1 gap-2">
                        <div>
                          <label className="text-slate-500 block mb-1 font-semibold">Chọn Kênh Kiếm tiền & Sản phẩm mẫu</label>
                          <select
                            value={selectedChannelId}
                            onChange={(e) => {
                              setSelectedChannelId(e.target.value);
                              // Reset custom price on change
                              setCustomPrice('');
                            }}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg font-medium text-slate-800"
                          >
                            <option value="">-- Chọn cách kiếm tiền --</option>
                            {channels.map(c => (
                              <option key={c.id} value={c.id}>{c.name} - ({c.productName} - {formatVND(c.price)})</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="text-slate-500 block mb-1 font-semibold">Số lượng bán</label>
                          <input
                            type="number"
                            min="1"
                            value={saleQty}
                            onChange={(e) => setSaleQty(parseInt(e.target.value) || 1)}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold text-slate-800 text-center"
                          />
                        </div>

                        <div>
                          <label className="text-slate-500 block mb-1 font-semibold">Giá bán thực tế (VND) (Để trống để lấy mặc định)</label>
                          <input
                            type="number"
                            placeholder="Mặc định"
                            value={customPrice}
                            onChange={(e) => setCustomPrice(e.target.value)}
                            className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold text-slate-800 text-right"
                          />
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleAddSaleToLog}
                        className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition flex items-center justify-center gap-1.5"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Ghi nhận đơn bán hàng
                      </button>
                    </div>

                    {/* Sales list for selected date */}
                    <div className="space-y-2">
                      <h5 className="text-xs font-bold text-slate-700">Đơn hàng trong ngày ({currentLog.sales.length})</h5>
                      
                      {currentLog.sales.map(sale => {
                        const originalChannel = channels.find(c => c.id === sale.channelId);
                        return (
                          <div key={sale.id} className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl transition text-xs border border-slate-100">
                            <div>
                              <span className="font-bold text-slate-800 block">{sale.productName}</span>
                              <span className="text-slate-400 text-[10px]">
                                {originalChannel ? originalChannel.name : 'Khác'} • {sale.quantity} x {formatVND(sale.price)}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="font-extrabold text-slate-900">{formatVND(sale.quantity * sale.price)}</span>
                              <button
                                onClick={() => handleRemoveSaleFromLog(sale.id)}
                                className="p-1 hover:bg-slate-200 text-rose-600 rounded"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })}

                      {currentLog.sales.length === 0 && (
                        <p className="text-[11px] text-slate-400 italic py-2 text-center">Chưa có phát sinh doanh thu hôm nay.</p>
                      )}
                    </div>

                  </div>
                )}
              </div>

              {/* Expense Tracker */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4" id="daily_expense_section">
                <div>
                  <h4 className="font-bold text-slate-800 text-base">3. Chi tiêu hỗ trợ công việc</h4>
                  <p className="text-xs text-slate-500 mt-1">Theo dõi tiến độ chi tiêu hàng ngày (Ví dụ: Quảng cáo, server, ăn uống, tiếp khách, điện nước...)</p>
                </div>

                <div className="space-y-3">
                  {/* Add expense sub-form */}
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 space-y-3 text-xs">
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-slate-500 block mb-1 font-semibold">Khoản mục</label>
                        <select
                          value={expenseCategory}
                          onChange={(e) => setExpenseCategory(e.target.value)}
                          className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold text-slate-800"
                        >
                          <option value="Quảng cáo">Quảng cáo</option>
                          <option value="Phần mềm">Phần mềm</option>
                          <option value="Nhân sự">Nhân sự</option>
                          <option value="Sinh hoạt">Sinh hoạt</option>
                          <option value="Khác">Khác</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-slate-500 block mb-1 font-semibold">Số tiền chi (VND)</label>
                        <input
                          type="number"
                          placeholder="Số tiền chi"
                          value={expenseAmount}
                          onChange={(e) => setExpenseAmount(e.target.value)}
                          className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold text-slate-800"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-slate-500 block mb-1 font-semibold">Mô tả cụ thể</label>
                      <input
                        type="text"
                        placeholder="Ví dụ: Nạp ngân sách tài khoản Facebook Ads..."
                        value={expenseDesc}
                        onChange={(e) => setExpenseDesc(e.target.value)}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg font-semibold text-slate-800"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleAddExpenseToLog}
                      className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-lg text-xs transition flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Ghi nhận chi tiêu hôm nay
                    </button>
                  </div>

                  {/* Expenses list for selected date */}
                  <div className="space-y-2">
                    <h5 className="text-xs font-bold text-slate-700">Chi phí trong ngày ({currentLog.expenses.length})</h5>
                    
                    {currentLog.expenses.map(exp => (
                      <div key={exp.id} className="flex items-center justify-between p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl transition text-xs border border-slate-100">
                        <div>
                          <span className="font-bold text-slate-800 block">{exp.description}</span>
                          <span className="text-slate-400 text-[10px]">{exp.category}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-rose-600">{formatVND(exp.amount)}</span>
                          <button
                            onClick={() => handleRemoveExpenseFromLog(exp.id)}
                            className="p-1 hover:bg-slate-200 text-rose-600 rounded"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}

                    {currentLog.expenses.length === 0 && (
                      <p className="text-[11px] text-slate-400 italic py-2 text-center">Chưa có chi tiêu phát sinh hôm nay.</p>
                    )}
                  </div>

                </div>
              </div>

            </div>

          </div>
        )}

        {/* ==================== TAB 3: SYSTEM PARAMETERS & FUNNEL SETUP ==================== */}
        {activeTab === 'setup' && (
          <div className="space-y-6" id="setup_tab_view">
            
            {/* Quick Presets Guide */}
            <div className="bg-gradient-to-br from-indigo-900 to-slate-900 text-white p-6 rounded-2xl shadow-md">
              <h3 className="text-lg font-bold">Khu Vực Thiết Lập Biến Số Hệ Thống</h3>
              <p className="text-xs text-indigo-200 mt-1 max-w-3xl leading-relaxed">
                Đòn bẩy, cách kiếm tiền, và các nền tảng mạng xã hội là các biến số làm nền móng giúp phễu kinh doanh tự động vận hành. Bạn có thể tự ý chỉnh sửa, thêm mới không giới hạn để khớp với lộ trình thực tế của bạn!
              </p>
            </div>

            {/* Social media customized platforms configuration */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm" id="platform_setup_card">
              <div className="border-b border-slate-100 pb-4 mb-5">
                <h4 className="font-extrabold text-slate-800 text-base">Cấu hình Hệ thống Mạng Xã Hội Đăng Video</h4>
                <p className="text-xs text-slate-500 mt-1">Cho phép tự ý thêm mới mạng xã hội tùy biến và thiết lập mục tiêu video tối thiểu hàng ngày.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Add Platform Form */}
                <form onSubmit={handleAddPlatform} className="lg:col-span-4 bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4">
                  <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                    {editingPlatformId ? 'Cập Nhật Mạng Xã Hội' : 'Thêm Mạng Xã Hội Mới'}
                  </h5>
                  
                  <div>
                    <label className="text-xs text-slate-600 block mb-1 font-semibold">Tên Nền Tảng MXH</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Threads, Pinterest, Web Blog..."
                      value={newPlatformName}
                      onChange={(e) => setNewPlatformName(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 block mb-1 font-semibold">Kế hoạch Up video hàng ngày mặc định</label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="100"
                      value={newPlatformDefaultTarget}
                      onChange={(e) => setNewPlatformDefaultTarget(parseInt(e.target.value) || 1)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-800"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs transition"
                    >
                      {editingPlatformId ? 'Lưu cập nhật' : 'Thêm mới'}
                    </button>
                    {editingPlatformId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingPlatformId(null);
                          setNewPlatformName('');
                          setNewPlatformDefaultTarget(1);
                        }}
                        className="px-3 py-2 bg-slate-200 text-slate-700 font-bold rounded-lg text-xs transition"
                      >
                        Hủy
                      </button>
                    )}
                  </div>
                </form>

                {/* List Platforms Table */}
                <div className="lg:col-span-8">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 font-bold">
                          <th className="py-2">Tên mạng xã hội</th>
                          <th className="py-2 text-center">Kế hoạch đăng video / ngày</th>
                          <th className="py-2 text-right">Hành động</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {platforms.map(plat => (
                          <tr key={plat.id} className="hover:bg-slate-50/50 transition">
                            <td className="py-3">
                              <span className="font-bold text-slate-900 block">{plat.name}</span>
                            </td>
                            <td className="py-3 text-center font-bold text-slate-700">
                              {plat.defaultTargetVideos} video / ngày
                            </td>
                            <td className="py-3 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => handleEditPlatform(plat)}
                                  className="p-1 hover:bg-slate-100 text-slate-600 rounded"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeletePlatform(plat.id)}
                                  className="p-1 hover:bg-slate-100 text-rose-600 rounded"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                        {platforms.length === 0 && (
                          <tr>
                            <td colSpan={3} className="py-8 text-center text-slate-400 italic">
                              Chưa có mạng xã hội nào. Hãy điền form bên cạnh để thêm mới.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>

            {/* Monetization Channels Configuration */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm" id="channels_setup_card">
              <div className="border-b border-slate-100 pb-4 mb-5 flex justify-between items-center">
                <div>
                  <h4 className="font-extrabold text-slate-800 text-base">Cấu hình Cách Kiếm Tiền & Giá Sản Phẩm</h4>
                  <p className="text-xs text-slate-500 mt-1">Nơi quản lý phễu sản phẩm, cấu hình đơn giá của từng sản phẩm để dễ dàng tra cứu khi tạo nhật ký doanh số hàng ngày.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Form to add/edit channel */}
                <form onSubmit={handleAddChannel} className="lg:col-span-4 bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4">
                  <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                    {editingChannelId ? 'Cập Nhật Kênh Kiếm Tiền' : 'Thêm Kênh Mới'}
                  </h5>
                  
                  <div>
                    <label className="text-xs text-slate-600 block mb-1 font-semibold">Tên Cách Kiếm Tiền</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Trading, Bán BOT EA, Youtube..."
                      value={newChannelName}
                      onChange={(e) => setNewChannelName(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 block mb-1 font-semibold">Tên Sản Phẩm Chính</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: BOT EA Scalper Gold, Khóa học AI..."
                      value={newChannelProduct}
                      onChange={(e) => setNewChannelProduct(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 block mb-1 font-semibold">Mức Giá Mặc Định / Sản Phẩm (VND)</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: 1200000"
                      value={newChannelPrice}
                      onChange={(e) => setNewChannelPrice(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm font-bold text-slate-800"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs transition"
                    >
                      {editingChannelId ? 'Lưu cập nhật' : 'Thêm mới'}
                    </button>
                    {editingChannelId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingChannelId(null);
                          setNewChannelName('');
                          setNewChannelProduct('');
                          setNewChannelPrice('');
                        }}
                        className="px-3 py-2 bg-slate-200 text-slate-700 font-bold rounded-lg text-xs transition"
                      >
                        Hủy
                      </button>
                    )}
                  </div>

                  {/* Recommendations panel */}
                  <div className="pt-2 border-t border-slate-200/50">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1.5">Gợi ý cách kiếm tiền thịnh hành:</span>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => handleApplyPresetChannel('Bán khóa học', 'Khóa học Video AI Pro', 1200000)}
                        className="text-[10px] bg-white hover:bg-indigo-50 border border-slate-200 text-slate-700 px-2 py-1 rounded transition"
                      >
                        + Khóa học online
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyPresetChannel('Bán BOT EA', 'BOT EA Gold Scalper', 4500000)}
                        className="text-[10px] bg-white hover:bg-indigo-50 border border-slate-200 text-slate-700 px-2 py-1 rounded transition"
                      >
                        + BOT EA
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyPresetChannel('Tiếp thị liên kết (Affiliate)', 'Hoa hồng Referral Link', 250000)}
                        className="text-[10px] bg-white hover:bg-indigo-50 border border-slate-200 text-slate-700 px-2 py-1 rounded transition"
                      >
                        + Affiliate
                      </button>
                    </div>
                  </div>
                </form>

                {/* List channels table */}
                <div className="lg:col-span-8">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 text-slate-400 font-bold">
                          <th className="py-2">Kênh kiếm tiền & Sản phẩm</th>
                          <th className="py-2 text-right">Mức giá mặc định</th>
                          <th className="py-2 text-right">Thao tác</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {channels.map(chan => (
                          <tr key={chan.id} className="hover:bg-slate-50/50 transition">
                            <td className="py-3">
                              <span className="font-bold text-slate-950 block">{chan.name}</span>
                              <span className="text-xs text-slate-400">Sản phẩm: {chan.productName}</span>
                            </td>
                            <td className="py-3 text-right font-bold text-slate-900">
                              {formatVND(chan.price)}
                            </td>
                            <td className="py-3 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  onClick={() => handleEditChannel(chan)}
                                  className="p-1 hover:bg-slate-100 text-slate-600 rounded"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  onClick={() => handleDeleteChannel(chan.id)}
                                  className="p-1 hover:bg-slate-100 text-rose-600 rounded"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}

                        {channels.length === 0 && (
                          <tr>
                            <td colSpan={3} className="py-8 text-center text-slate-400 italic">
                              Chưa có kênh kiếm tiền nào được thiết lập. Hãy thêm cách kiếm tiền của bạn!
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            </div>

            {/* Strategic Leverages Configuration */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm" id="leverage_setup_card">
              <div className="border-b border-slate-100 pb-4 mb-5">
                <h4 className="font-extrabold text-slate-800 text-base">Hệ Thống Đòn Bẩy Áp Dụng</h4>
                <p className="text-xs text-slate-500 mt-1">Các đòn bẩy bạn sử dụng (ví dụ: Công nghệ AI, kiến thức, quảng cáo, mạng xã hội, nhân viên, tự động hóa...). Giúp kiểm toán tài nguyên hỗ trợ nâng cao hiệu suất.</p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                
                {/* Form to add/edit Leverage */}
                <form onSubmit={handleAddLeverage} className="lg:col-span-4 bg-slate-50 p-4 rounded-xl border border-slate-100 space-y-4">
                  <h5 className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                    {editingLeverageId ? 'Cập Nhật Đòn Bẩy' : 'Thêm Đòn Bẩy Mới'}
                  </h5>
                  
                  <div>
                    <label className="text-xs text-slate-600 block mb-1 font-semibold">Tên Đòn Bẩy</label>
                    <input
                      type="text"
                      required
                      placeholder="Ví dụ: Công nghệ AI ChatGPT/Midjourney"
                      value={newLeverageName}
                      onChange={(e) => setNewLeverageName(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 block mb-1 font-semibold">Phân Loại Đòn Bẩy</label>
                    <select
                      value={newLeverageType}
                      onChange={(e) => setNewLeverageType(e.target.value)}
                      className="w-full p-2.5 bg-white border border-slate-200 rounded-lg text-sm font-semibold text-slate-800"
                    >
                      <option value="Công nghệ AI">Công nghệ AI</option>
                      <option value="Kiến thức/Kinh nghiệm">Kiến thức/Kinh nghiệm</option>
                      <option value="Nhân sự/Nhân lực">Nhân sự/Nhân lực</option>
                      <option value="Truyền thông/Mạng xã hội">Truyền thông/Mạng xã hội</option>
                      <option value="Vốn/Tài chính">Vốn/Tài chính</option>
                      <option value="Khác">Khác</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-xs text-slate-600 block mb-1 font-semibold">Mô Tả Áp Dụng Chi Tiết</label>
                    <textarea
                      required
                      placeholder="Hãy nêu cụ thể đòn bẩy này được bạn khai thác như thế nào để x5 x10 hiệu quả công việc..."
                      value={newLeverageDesc}
                      onChange={(e) => setNewLeverageDesc(e.target.value)}
                      className="w-full h-24 p-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:outline-none resize-none text-slate-700 font-semibold"
                    ></textarea>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="submit"
                      className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs transition"
                    >
                      {editingLeverageId ? 'Cập nhật' : 'Thêm mới'}
                    </button>
                    {editingLeverageId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditingLeverageId(null);
                          setNewLeverageName('');
                          setNewLeverageDesc('');
                        }}
                        className="px-3 py-2 bg-slate-200 text-slate-700 font-bold rounded-lg text-xs transition"
                      >
                        Hủy
                      </button>
                    )}
                  </div>

                  {/* Presets */}
                  <div className="pt-2 border-t border-slate-200/50">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">Đòn bẩy gợi ý:</span>
                    <div className="flex flex-wrap gap-1">
                      <button
                        type="button"
                        onClick={() => handleApplyPresetLeverage('Đội ngũ Editor tự do', 'Nhân sự/Nhân lực', 'Thuê 2 editor bán thời gian xử lý dựng thô thô và viết phụ đề cho 10 video mỗi tuần.')}
                        className="text-[10px] bg-white hover:bg-indigo-50 border border-slate-200 text-slate-700 px-1.5 py-0.5 rounded transition"
                      >
                        + Editor Outsource
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApplyPresetLeverage('Hệ thống Email Automation', 'Công nghệ AI', 'Dùng Mailchimp để chăm sóc và tự động gửi bài học giá trị vào lúc 8h sáng mỗi ngày.')}
                        className="text-[10px] bg-white hover:bg-indigo-50 border border-slate-200 text-slate-700 px-1.5 py-0.5 rounded transition"
                      >
                        + Email Auto
                      </button>
                    </div>
                  </div>
                </form>

                {/* List leverages table */}
                <div className="lg:col-span-8">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {leverages.map(lev => (
                      <div key={lev.id} className="p-4 bg-slate-50 border border-slate-100 rounded-xl relative group flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-700 px-2 py-0.5 bg-indigo-50 rounded-full">
                              {lev.type}
                            </span>
                            <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition">
                              <button
                                onClick={() => handleEditLeverage(lev)}
                                className="p-1 text-slate-600 hover:text-slate-900 rounded"
                              >
                                <Edit3 className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleDeleteLeverage(lev.id)}
                                className="p-1 text-rose-600 hover:text-rose-800 rounded"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                          
                          <h5 className="font-extrabold text-slate-900 text-sm mt-2">{lev.name}</h5>
                          <p className="text-xs text-slate-600 mt-1.5 leading-relaxed font-medium">
                            {lev.description}
                          </p>
                        </div>
                      </div>
                    ))}

                    {leverages.length === 0 && (
                      <div className="col-span-2 py-12 text-center text-slate-400 italic border border-dashed border-slate-200 rounded-xl bg-slate-50">
                        Chưa ghi nhận đòn bẩy chiến lược nào.
                      </div>
                    )}
                  </div>
                </div>

              </div>
            </div>

          </div>
        )}

      </main>

      {/* ==================== GOOGLE DRIVE DIALOGS & MODALS ==================== */}
      
      {/* 1. Backups Manager Modal */}
      {showDriveModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" id="drive_backups_modal">
          <div className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-100 flex flex-col max-h-[85vh]">
            {/* Modal Header */}
            <div className="p-5 bg-slate-900 text-white flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Cloud className="w-5 h-5 text-indigo-400 animate-pulse" />
                <div>
                  <h3 className="font-bold text-base">Bản sao lưu trên Google Drive</h3>
                  <p className="text-[10px] text-slate-400">Danh sách các file lưu trữ cấu hình & nhật ký của bạn</p>
                </div>
              </div>
              <button 
                onClick={() => setShowDriveModal(false)}
                className="text-slate-400 hover:text-white p-1 hover:bg-slate-800 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              {isDriveLoading ? (
                <div className="flex flex-col items-center justify-center py-12 gap-3">
                  <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin" />
                  <p className="text-xs text-slate-500 font-medium">Đang tải danh sách từ Google Drive...</p>
                </div>
              ) : driveFiles.length === 0 ? (
                <div className="text-center py-12 space-y-2">
                  <CloudOff className="w-10 h-10 text-slate-300 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">Chưa có bản sao lưu nào</p>
                  <p className="text-xs text-slate-400 max-w-xs mx-auto">Nhấp vào nút "Lưu Bản Sao" để đồng bộ dữ liệu hiện tại của bạn lên Google Drive.</p>
                  <button
                    onClick={() => {
                      setShowDriveModal(false);
                      setShowDriveBackupConfirm(true);
                    }}
                    className="mt-4 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition"
                  >
                    Tạo bản sao lưu ngay
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {driveFiles.map(file => (
                    <div 
                      key={file.id} 
                      className="p-3.5 bg-slate-50 border border-slate-150 rounded-xl flex items-center justify-between gap-4 hover:border-indigo-200 transition"
                    >
                      <div className="min-w-0">
                        <span className="font-bold text-slate-800 text-sm block truncate" title={file.name}>
                          {file.name}
                        </span>
                        <span className="text-[10px] text-slate-500 block mt-1 font-medium">
                          Cập nhật: {new Date(file.modifiedTime).toLocaleString('vi-VN')}
                        </span>
                        {file.size && (
                          <span className="text-[10px] text-indigo-600 font-semibold mt-0.5 block">
                            Dung lượng: {(parseInt(file.size) / 1024).toFixed(1)} KB
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          onClick={() => setShowDriveRestoreConfirm(file.id)}
                          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold rounded-lg text-[11px] transition"
                        >
                          Khôi phục
                        </button>
                        <button
                          onClick={() => handleDeleteFromDrive(file.id)}
                          className="p-1.5 hover:bg-rose-50 hover:text-rose-600 text-slate-400 rounded-lg transition"
                          title="Xóa tệp lưu trữ này"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-2">
              <button
                onClick={() => fetchDriveFiles(accessToken || '')}
                className="px-3.5 py-2 bg-white hover:bg-slate-100 border border-slate-250 text-slate-700 font-bold rounded-xl text-xs transition flex items-center gap-1"
                disabled={isDriveLoading}
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isDriveLoading ? 'animate-spin' : ''}`} />
                <span>Làm mới</span>
              </button>
              <button
                onClick={() => {
                  setShowDriveModal(false);
                  setShowDriveBackupConfirm(true);
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition flex items-center gap-1"
              >
                <Save className="w-3.5 h-3.5" />
                <span>Tạo bản sao mới</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Backup Confirm Modal */}
      {showDriveBackupConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" id="drive_backup_confirm_modal">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 text-center space-y-4">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
              <Save className="w-6 h-6 animate-bounce" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Đồng bộ lên Google Drive?</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Hành động này sẽ lưu toàn bộ biến số, phễu đòn bẩy, và lịch sử chi tiêu/tiến độ hàng ngày hiện tại của bạn vào tệp <strong className="text-slate-800">ke_hoach_kiem_tien_backup.json</strong> trên tài khoản Drive liên kết.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowDriveBackupConfirm(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleBackupToDrive}
                disabled={isDriveLoading}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1"
              >
                {isDriveLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>Xác nhận sao lưu</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. Restore Confirm Modal */}
      {showDriveRestoreConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" id="drive_restore_confirm_modal">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 text-center space-y-4">
            <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-full flex items-center justify-center mx-auto">
              <RefreshCw className="w-6 h-6 animate-spin" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg text-amber-700">Khôi phục từ Google Drive?</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                <strong className="text-rose-600 font-extrabold">CẢNH BÁO:</strong> Hành động này sẽ tải tệp dữ liệu đã chọn từ Google Drive và <strong className="text-slate-800">GHI ĐÈ TOÀN BỘ</strong> các cấu hình, đòn bẩy, và tiến độ hiện tại trên thiết bị này. Dữ liệu chưa lưu sẽ bị mất!
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowDriveRestoreConfirm(null)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
              >
                Quay lại
              </button>
              <button
                onClick={() => handleRestoreFromDrive(showDriveRestoreConfirm)}
                disabled={isDriveLoading}
                className="flex-1 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1"
              >
                {isDriveLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>Xác nhận khôi phục</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Export Report Confirm Modal */}
      {showDriveExportConfirm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" id="drive_export_confirm_modal">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 text-center space-y-4">
            <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg">Xuất báo cáo lên Google Drive?</h3>
              <p className="text-xs text-slate-500 mt-2 leading-relaxed">
                Tạo một tệp báo cáo văn bản tóm tắt tình hình các kênh kiếm tiền, hiệu suất video đa nền tảng và tổng hợp tài chính của bạn, lưu trữ trực tiếp dưới dạng tệp văn bản mới trên Drive.
              </p>
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setShowDriveExportConfirm(false)}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
              >
                Hủy bỏ
              </button>
              <button
                onClick={handleExportReportToDrive}
                disabled={isDriveLoading}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition flex items-center justify-center gap-1"
              >
                {isDriveLoading ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                <span>Xuất báo cáo</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
