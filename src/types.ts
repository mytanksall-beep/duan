export interface MonetizationChannel {
  id: string;
  name: string;      // Tên cách kiếm tiền (e.g., "Trading", "Bán khóa học", "Affiliate", "Bán BOT EA", "YouTube")
  productName: string; // Tên sản phẩm/dịch vụ chính
  price: number;     // Đơn giá sản phẩm/dịch vụ (VND)
  description?: string;
}

export interface Leverage {
  id: string;
  name: string;      // Tên đòn bẩy (e.g., "Công nghệ AI", "Kiến thức kinh nghiệm", "Số lượng nhân viên", "Nền tảng quảng cáo")
  type: string;      // Nhóm đòn bẩy
  description: string; // Cách thức áp dụng cụ thể
}

export interface SocialPlatform {
  id: string;
  name: string;      // Tên nền tảng (e.g., "YouTube", "TikTok", "Facebook", "X", "Instagram")
  defaultTargetVideos: number; // Kế hoạch số video cần up mỗi ngày mặc định
}

export interface PlatformDailyMetric {
  platformId: string;
  expectedVideos: number; // Dự kiến up ngày hôm đó
  actualVideos: number;   // Thực tế up ngày hôm đó
  views: number;          // Số view ngày hôm đó
}

export interface SaleItem {
  id: string;
  channelId: string;      // Thuộc cách kiếm tiền nào
  productName: string;    // Tên sản phẩm đã bán
  quantity: number;       // Số lượng đã bán
  price: number;          // Đơn giá bán thực tế (VND)
}

export interface ExpenseItem {
  id: string;
  category: string;       // Loại chi tiêu (e.g., "Quảng cáo", "Phần mềm", "Nhân sự", "Sinh hoạt", "Khác")
  amount: number;         // Số tiền chi (VND)
  description: string;    // Ghi chú chi tiêu
}

export interface DailyLog {
  date: string;           // Định dạng YYYY-MM-DD
  platformMetrics: PlatformDailyMetric[]; // Chỉ số theo từng nền tảng
  sales: SaleItem[];      // Các đơn hàng/sản phẩm đã bán trong ngày
  expenses: ExpenseItem[]; // Các khoản chi tiêu trong ngày
  notes?: string;         // Ghi chú ngày hôm đó
}

export interface AppState {
  channels: MonetizationChannel[];
  leverages: Leverage[];
  platforms: SocialPlatform[];
  dailyLogs: Record<string, DailyLog>; // key là ngày YYYY-MM-DD
}
