import React, { useEffect, useState } from 'react'
import QRCode from 'qrcode'

export const FONT_OPTIONS = [
  { id: 'sans', label: 'Be Vietnam Pro', family: "'Be Vietnam Pro', 'Inter', Arial, sans-serif", headerFamily: "Georgia, 'Times New Roman', serif" },
  { id: 'jakarta', label: 'Plus Jakarta', family: "'Plus Jakarta Sans', 'Be Vietnam Pro', sans-serif", headerFamily: "'Plus Jakarta Sans', sans-serif" },
  { id: 'serif', label: 'Georgia Serif', family: "Georgia, 'Times New Roman', serif", headerFamily: "Georgia, 'Times New Roman', serif" },
  { id: 'mono', label: 'JetBrains Mono', family: "'JetBrains Mono', monospace", headerFamily: "'JetBrains Mono', monospace" },
  { id: 'arial_black', label: 'Arial Black', family: "'Arial Black', 'Be Vietnam Pro', Impact, sans-serif", headerFamily: "'Arial Black', Impact, sans-serif" },
  { id: 'condensed', label: 'Condensed Tech', family: "'Trebuchet MS', 'Be Vietnam Pro', sans-serif", headerFamily: "'Trebuchet MS', sans-serif" },
  { id: 'times', label: 'Times New Roman', family: "'Times New Roman', Georgia, serif", headerFamily: "'Times New Roman', Georgia, serif" }
]

export const QUICK_TEXT_PRESETS = [
  {
    id: 'heading',
    label: 'Tiêu đề lớn',
    desc: 'Chữ in đậm cỡ lớn đặt tự do',
    el: {
      type: 'text',
      text: 'MÁY BƠM CHÍNH HÃNG',
      x: 18,
      y: 12,
      w: 220,
      h: 34,
      fontSize: 15.5,
      fontWeight: 800,
      color: '#1e3a8a',
      bgColor: 'transparent',
      bgOpacity: 0,
      borderWidth: 0,
      borderColor: '#1e3a8a',
      borderRadius: 6,
      align: 'center',
      uppercase: true
    }
  },
  {
    id: 'spec_pill',
    label: 'Nhãn hộp màu nổi',
    desc: 'Khung bo tròn tô màu nền',
    el: {
      type: 'text',
      text: '100% DÂY ĐỒNG • IP68',
      x: 24,
      y: 22,
      w: 175,
      h: 26,
      fontSize: 11,
      fontWeight: 800,
      color: '#ffffff',
      bgColor: '#b91c1c',
      bgOpacity: 100,
      borderWidth: 0,
      borderColor: '#b91c1c',
      borderRadius: 999,
      align: 'center',
      uppercase: true
    }
  },
  {
    id: 'serial_box',
    label: 'Ô Serial / Ngày SX',
    desc: 'Khung viền kỹ thuật chuẩn mác máy',
    el: {
      type: 'text',
      text: 'S/N: TT-2026-0089',
      x: 22,
      y: 32,
      w: 155,
      h: 25,
      fontSize: 10.5,
      fontWeight: 700,
      fontId: 'mono',
      color: '#0f172a',
      bgColor: '#f8fafc',
      bgOpacity: 95,
      borderWidth: 1.4,
      borderColor: '#334155',
      borderRadius: 4,
      align: 'center',
      uppercase: false
    }
  },
  {
    id: 'body_note',
    label: 'Dòng ghi chú / Đơn vị phân phối',
    desc: 'Chữ mảnh ghi địa chỉ, SĐT, xuất xứ',
    el: {
      type: 'text',
      text: 'Phân phối: Công ty TNHH Máy Bơm T&T\nHotline: 0964.220.894',
      x: 20,
      y: 40,
      w: 235,
      h: 34,
      fontSize: 9.5,
      fontWeight: 600,
      color: '#334155',
      bgColor: 'transparent',
      bgOpacity: 0,
      borderWidth: 0,
      borderColor: '#94a3b8',
      borderRadius: 4,
      align: 'center',
      uppercase: false
    }
  }
]

export const STICKER_CATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'tech', label: 'Kỹ thuật & ISO' },
  { id: 'noel', label: 'Noel / Giáng Sinh' },
  { id: 'tet', label: 'Tết & Lễ Hội' },
  { id: 'event', label: 'Khuyến Mãi & Cờ' }
]

export const STICKER_PRESETS = [
  // ── 1. KỸ THUẬT MÁC MÁY CHUẨN ISO / IEC (16) ──
  { id: 'ce_mark', cat: 'tech', label: 'CE Chuẩn Âu', defaultColor: '#0f172a', w: 54, h: 38 },
  { id: 'iso_stamp', cat: 'tech', label: 'Dấu ISO 9001', defaultColor: '#1e3a8a', w: 56, h: 56 },
  { id: 'qc_pass_pro', cat: 'tech', label: 'QC Passed', defaultColor: '#15803d', w: 62, h: 34 },
  { id: 'vn_inspect_seal', cat: 'tech', label: 'Dấu Đã Kiểm Định', defaultColor: '#b91c1c', w: 60, h: 60 },
  { id: 'copper_seal', cat: 'tech', label: '100% Copper', defaultColor: '#9a3412', w: 58, h: 58 },
  { id: 'ip68_tag', cat: 'tech', label: 'Chuẩn IP68', defaultColor: '#0369a1', w: 58, h: 28 },
  { id: 'ac_3phase', cat: 'tech', label: 'Điện 3 Pha 3~', defaultColor: '#0f172a', w: 54, h: 30 },
  { id: 'iso_voltage', cat: 'tech', label: 'Cảnh báo Điện ISO', defaultColor: '#ca8a04', w: 46, h: 42 },
  { id: 'earth_ground', cat: 'tech', label: 'Tiếp địa (⏚)', defaultColor: '#0f172a', w: 38, h: 38 },
  { id: 'rot_arrow_cw', cat: 'tech', label: 'Chiều quay CW', defaultColor: '#b91c1c', w: 58, h: 28 },
  { id: 'impeller_cad', cat: 'tech', label: 'Cánh bơm CAD', defaultColor: '#1e40af', w: 44, h: 44 },
  { id: 'gauge_cad', cat: 'tech', label: 'Áp kế Manometer', defaultColor: '#0f172a', w: 44, h: 44 },
  { id: 'head_arrow', cat: 'tech', label: 'Ký hiệu Hmax', defaultColor: '#1d4ed8', w: 40, h: 44 },
  { id: 'flow_arrow', cat: 'tech', label: 'Ký hiệu Qmax', defaultColor: '#0284c7', w: 52, h: 30 },
  { id: 'warranty_12m', cat: 'tech', label: 'Bảo hành 12T', defaultColor: '#1e3a8a', w: 56, h: 56 },
  { id: 'fire_pccc_pro', cat: 'tech', label: 'PCCC Chuyên Dụng', defaultColor: '#b91c1c', w: 64, h: 30 },

  // ── 2. GIÁNG SINH / NOEL (11) ──
  { id: 'noel_hat', cat: 'noel', label: 'Mũ Noel (Đội góc)', defaultColor: '#dc2626', w: 56, h: 46 },
  { id: 'noel_snowflake', cat: 'noel', label: 'Bông Tuyết Tinh Xảo', defaultColor: '#0284c7', w: 48, h: 48 },
  { id: 'noel_pine', cat: 'noel', label: 'Cây Thông Noel', defaultColor: '#15803d', w: 48, h: 58 },
  { id: 'noel_wreath', cat: 'noel', label: 'Vòng Nguyệt Quế', defaultColor: '#15803d', w: 56, h: 56 },
  { id: 'noel_bells', cat: 'noel', label: 'Chuông Giáng Sinh', defaultColor: '#ca8a04', w: 52, h: 50 },
  { id: 'noel_bauble', cat: 'noel', label: 'Châu Treo Noel', defaultColor: '#dc2626', w: 42, h: 52 },
  { id: 'noel_gift', cat: 'noel', label: 'Hộp Quà Nơ Đỏ', defaultColor: '#dc2626', w: 46, h: 48 },
  { id: 'noel_cane', cat: 'noel', label: 'Kẹo Gậy Noel', defaultColor: '#dc2626', w: 38, h: 52 },
  { id: 'noel_reindeer', cat: 'noel', label: 'Tuần Lộc Vàng', defaultColor: '#b45309', w: 48, h: 52 },
  { id: 'noel_star', cat: 'noel', label: 'Sao Giáng Sinh', defaultColor: '#eab308', w: 50, h: 50 },
  { id: 'noel_banner', cat: 'noel', label: 'Nhãn Merry Xmas', defaultColor: '#b91c1c', w: 112, h: 32 },

  // ── 3. TẾT NGUYÊN ĐÁN & LỄ HỘI Á ĐÔNG (11) ──
  { id: 'tet_mai', cat: 'tet', label: 'Hoa Mai 5 Cánh', defaultColor: '#eab308', w: 48, h: 48 },
  { id: 'tet_dao', cat: 'tet', label: 'Hoa Đào Xuân', defaultColor: '#e11d48', w: 48, h: 48 },
  { id: 'tet_branch_mai', cat: 'tet', label: 'Cành Mai Góc Tem', defaultColor: '#eab308', w: 78, h: 48 },
  { id: 'tet_lantern', cat: 'tet', label: 'Đèn Lồng Đỏ', defaultColor: '#dc2626', w: 44, h: 62 },
  { id: 'tet_lixi', cat: 'tet', label: 'Bao Lì Xì Lộc', defaultColor: '#dc2626', w: 42, h: 56 },
  { id: 'tet_coin', cat: 'tet', label: 'Đồng Tiền Vàng', defaultColor: '#ca8a04', w: 46, h: 46 },
  { id: 'tet_firecracker', cat: 'tet', label: 'Dây Pháo Đỏ', defaultColor: '#dc2626', w: 36, h: 66 },
  { id: 'tet_fan', cat: 'tet', label: 'Quạt Giấy Lễ Hội', defaultColor: '#b91c1c', w: 62, h: 40 },
  { id: 'tet_cloud', cat: 'tet', label: 'Vân Mây Cát Tường', defaultColor: '#ca8a04', w: 68, h: 34 },
  { id: 'tet_lotus', cat: 'tet', label: 'Hoa Sen Thanh Khiết', defaultColor: '#db2777', w: 54, h: 44 },
  { id: 'tet_banner', cat: 'tet', label: 'Tem Chúc Mừng Năm Mới', defaultColor: '#b91c1c', w: 118, h: 34 },

  // ── 4. SỰ KIỆN, KHUYẾN MÃI & XUẤT XỨ (12) ──
  { id: 'ev_sale_tag', cat: 'event', label: 'Tag Khuyến Mãi', defaultColor: '#dc2626', w: 64, h: 34 },
  { id: 'ev_best_seller', cat: 'event', label: 'Huy chương Top 1', defaultColor: '#ca8a04', w: 52, h: 58 },
  { id: 'ev_new_badge', cat: 'event', label: 'Nhãn NEW Mẫu Mới', defaultColor: '#2563eb', w: 58, h: 28 },
  { id: 'ev_vip_crown', cat: 'event', label: 'Vương Miện VIP', defaultColor: '#ca8a04', w: 50, h: 40 },
  { id: 'ev_laurel', cat: 'event', label: 'Vòng Nguyệt Quế Vàng', defaultColor: '#b45309', w: 58, h: 54 },
  { id: 'ev_flash_deal', cat: 'event', label: ' Giá Tốt Hôm Nay', defaultColor: '#ea580c', w: 86, h: 30 },
  { id: 'flag_vn', cat: 'event', label: 'Cờ Việt Nam', defaultColor: '#da251d', w: 54, h: 36 },
  { id: 'flag_it', cat: 'event', label: 'Cờ Ý (Italy)', defaultColor: '#16a34a', w: 54, h: 36 },
  { id: 'flag_jp', cat: 'event', label: 'Cờ Nhật (Japan)', defaultColor: '#bc002d', w: 54, h: 36 },
  { id: 'flag_de', cat: 'event', label: 'Cờ Đức (Germany)', defaultColor: '#111827', w: 54, h: 36 },
  { id: 'origin_it_tag', cat: 'event', label: 'Nhãn Italy Standard', defaultColor: '#0f172a', w: 96, h: 28 },
  { id: 'origin_tw_tag', cat: 'event', label: 'Nhãn Taiwan Tech', defaultColor: '#1e3a8a', w: 96, h: 28 }
]

export const SHAPE_PRESETS = [
  { id: 'rect', label: 'Hình chữ nhật', w: 130, h: 46, fill: '#eff6ff', fillOpacity: 85, stroke: '#2563eb', strokeWidth: 2, radius: 8 },
  { id: 'pill', label: 'Khung bo tròn', w: 140, h: 36, fill: '#1e3a8a', fillOpacity: 100, stroke: '#1e3a8a', strokeWidth: 0, radius: 999 },
  { id: 'outline_box', label: 'Khung viền rỗng', w: 150, h: 60, fill: '#ffffff', fillOpacity: 0, stroke: '#dc2626', strokeWidth: 2.2, radius: 6 },
  { id: 'circle', label: 'Hình tròn', w: 54, h: 54, fill: '#fef3c7', fillOpacity: 95, stroke: '#d97706', strokeWidth: 2, radius: 999 },
  { id: 'diamond', label: 'Hình thoi', w: 56, h: 56, fill: '#dbeafe', fillOpacity: 90, stroke: '#1d4ed8', strokeWidth: 2, radius: 0 },
  { id: 'line_h', label: 'Đường kẻ ngang', w: 180, h: 14, fill: 'transparent', fillOpacity: 0, stroke: '#334155', strokeWidth: 2.5, radius: 0 },
  { id: 'line_dash', label: 'Đường đứt nét', w: 180, h: 14, fill: 'transparent', fillOpacity: 0, stroke: '#64748b', strokeWidth: 2, dashed: true, radius: 0 },
  { id: 'line_v', label: 'Đường kẻ dọc', w: 14, h: 110, fill: 'transparent', fillOpacity: 0, stroke: '#334155', strokeWidth: 2.5, radius: 0 },
  { id: 'arrow_bar', label: 'Mũi tên kỹ thuật', w: 130, h: 24, fill: '#dc2626', fillOpacity: 100, stroke: '#dc2626', strokeWidth: 2.5, radius: 0 },
  { id: 'burst_seal', label: 'Phôi dấu răng cưa', w: 68, h: 68, fill: '#eab308', fillOpacity: 95, stroke: '#b45309', strokeWidth: 2, radius: 0 }
]

/**
 * Precision CAD / ISO / Event Vector Library (Clean geometric lines, zero cartoon clutter)
 */
export function VectorStickerSvg({ iconId, color = '#1e3a8a' }) {
  switch (iconId) {
    // ── 1. INDUSTRIAL & ISO TECHNICAL SYMBOLS ──
    case 'ce_mark':
      return (
        <svg viewBox="0 0 120 80" width="100%" height="100%">
          <path d="M52,14 A26,26 0 1,0 52,66" fill="none" stroke={color} strokeWidth="8.5" strokeLinecap="butt" />
          <path d="M108,14 A26,26 0 1,0 108,66" fill="none" stroke={color} strokeWidth="8.5" strokeLinecap="butt" />
          <line x1="82" y1="40" x2="104" y2="40" stroke={color} strokeWidth="8" />
        </svg>
      )

    case 'iso_stamp':
      return (
        <svg viewBox="0 0 100 100" width="100%" height="100%">
          <circle cx="50" cy="50" r="46" fill="none" stroke={color} strokeWidth="3.5" />
          <circle cx="50" cy="50" r="40" fill="none" stroke={color} strokeWidth="1.2" />
          <line x1="12" y1="36" x2="88" y2="36" stroke={color} strokeWidth="1.8" />
          <line x1="12" y1="64" x2="88" y2="64" stroke={color} strokeWidth="1.8" />
          <text x="50" y="29" textAnchor="middle" fill={color} fontSize="10.5" fontWeight="800" fontFamily="Arial, sans-serif" letterSpacing="1.5">CERTIFIED</text>
          <text x="50" y="56" textAnchor="middle" fill={color} fontSize="19" fontWeight="900" fontFamily="Arial, sans-serif" letterSpacing="1">ISO 9001</text>
          <text x="50" y="77" textAnchor="middle" fill={color} fontSize="9.5" fontWeight="800" fontFamily="Arial, sans-serif" letterSpacing="1.2">QUALITY</text>
        </svg>
      )

    case 'qc_pass_pro':
      return (
        <svg viewBox="0 0 140 72" width="100%" height="100%">
          <rect x="4" y="4" width="132" height="64" rx="8" fill="none" stroke={color} strokeWidth="4" />
          <rect x="10" y="10" width="120" height="52" rx="4" fill="none" stroke={color} strokeWidth="1.4" />
          <text x="70" y="36" textAnchor="middle" fill={color} fontSize="22" fontWeight="900" fontFamily="Arial, sans-serif" letterSpacing="2">QC PASSED</text>
          <text x="70" y="54" textAnchor="middle" fill={color} fontSize="10.5" fontWeight="800" fontFamily="Arial, sans-serif" letterSpacing="2.5">INSPECTED</text>
        </svg>
      )

    case 'vn_inspect_seal':
      return (
        <svg viewBox="0 0 110 110" width="100%" height="100%">
          <circle cx="55" cy="55" r="50" fill="none" stroke={color} strokeWidth="3.5" />
          <circle cx="55" cy="55" r="43" fill="none" stroke={color} strokeWidth="1.2" strokeDasharray="3 2" />
          <circle cx="55" cy="55" r="27" fill="none" stroke={color} strokeWidth="1.8" />
          <polygon points="55,14 57.5,20 64,20 58.8,23.8 60.8,30 55,26.2 49.2,30 51.2,23.8 46,20 52.5,20" fill={color} />
          <text x="55" y="52" textAnchor="middle" fill={color} fontSize="12" fontWeight="900" fontFamily="Arial, sans-serif">ĐẠT CHUẨN</text>
          <text x="55" y="66" textAnchor="middle" fill={color} fontSize="10.5" fontWeight="800" fontFamily="Arial, sans-serif">CHẤT LƯỢNG</text>
          <text x="55" y="96" textAnchor="middle" fill={color} fontSize="8.5" fontWeight="800" fontFamily="Arial, sans-serif" letterSpacing="1.5">CHÍNH HÃNG</text>
        </svg>
      )

    case 'copper_seal':
      return (
        <svg viewBox="0 0 110 110" width="100%" height="100%">
          <circle cx="55" cy="55" r="49" fill="#fffbeb" stroke={color} strokeWidth="4" />
          <circle cx="55" cy="55" r="42" fill="none" stroke={color} strokeWidth="1.5" />
          <text x="55" y="45" textAnchor="middle" fill={color} fontSize="24" fontWeight="900" fontFamily="Arial, sans-serif">100%</text>
          <text x="55" y="64" textAnchor="middle" fill={color} fontSize="12.5" fontWeight="900" fontFamily="Arial, sans-serif" letterSpacing="1">DÂY ĐỒNG</text>
          <text x="55" y="80" textAnchor="middle" fill={color} fontSize="8.5" fontWeight="700" fontFamily="Arial, sans-serif" letterSpacing="1">COPPER WIRE</text>
        </svg>
      )

    case 'ip68_tag':
      return (
        <svg viewBox="0 0 130 60" width="100%" height="100%">
          <rect x="3" y="3" width="124" height="54" rx="6" fill={color} />
          <rect x="7" y="7" width="116" height="46" rx="4" fill="none" stroke="#ffffff" strokeWidth="1.6" strokeOpacity="0.8" />
          <text x="65" y="39" textAnchor="middle" fill="#ffffff" fontSize="26" fontWeight="900" fontFamily="Arial, sans-serif" letterSpacing="2">IP68</text>
        </svg>
      )

    case 'ac_3phase':
      return (
        <svg viewBox="0 0 120 64" width="100%" height="100%">
          <rect x="3" y="3" width="114" height="58" rx="6" fill="none" stroke={color} strokeWidth="3.5" />
          <text x="36" y="44" textAnchor="middle" fill={color} fontSize="32" fontWeight="900" fontFamily="Arial, sans-serif">3</text>
          <path d="M58,33 Q69,17 80,33 T102,33" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
        </svg>
      )

    case 'iso_voltage':
      return (
        <svg viewBox="0 0 100 90" width="100%" height="100%">
          <polygon points="50,6 95,84 5,84" fill="#facc15" stroke="#111827" strokeWidth="5.5" strokeLinejoin="round" />
          <polygon points="52,26 36,53 50,53 44,76 66,46 51,46" fill="#111827" />
        </svg>
      )

    case 'earth_ground':
      return (
        <svg viewBox="0 0 64 64" width="100%" height="100%">
          <circle cx="32" cy="32" r="28" fill="none" stroke={color} strokeWidth="3.5" />
          <line x1="32" y1="12" x2="32" y2="33" stroke={color} strokeWidth="3.5" />
          <line x1="15" y1="33" x2="49" y2="33" stroke={color} strokeWidth="3.5" />
          <line x1="21" y1="41" x2="43" y2="41" stroke={color} strokeWidth="3.5" />
          <line x1="27" y1="49" x2="37" y2="49" stroke={color} strokeWidth="3.5" />
        </svg>
      )

    case 'rot_arrow_cw':
      return (
        <svg viewBox="0 0 140 60" width="100%" height="100%">
          <rect x="2" y="8" width="136" height="44" rx="6" fill="#ffffff" stroke={color} strokeWidth="3" />
          <text x="48" y="36" textAnchor="middle" fill={color} fontSize="15" fontWeight="900" fontFamily="Arial, sans-serif">ROTATION</text>
          <path d="M92,30 L120,30" stroke={color} strokeWidth="5" />
          <polygon points="130,30 115,19 115,41" fill={color} />
        </svg>
      )

    case 'impeller_cad':
      return (
        <svg viewBox="0 0 80 80" width="100%" height="100%" fill="none" stroke={color}>
          <circle cx="40" cy="40" r="35" strokeWidth="3.5" />
          <circle cx="40" cy="40" r="10" strokeWidth="3" />
          <circle cx="40" cy="40" r="3.5" fill={color} />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <path
              key={deg}
              d="M40,30 Q54,24 62,12"
              strokeWidth="3.2"
              strokeLinecap="round"
              transform={`rotate(${deg} 40 40)`}
            />
          ))}
        </svg>
      )

    case 'gauge_cad':
      return (
        <svg viewBox="0 0 80 80" width="100%" height="100%" fill="none" stroke={color}>
          <circle cx="40" cy="38" r="31" strokeWidth="3.5" />
          <path d="M20,50 A22,22 0 1,1 60,50" strokeWidth="2.5" strokeDasharray="4 3" />
          <line x1="40" y1="38" x2="55" y2="23" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="40" cy="38" r="4" fill={color} />
          <rect x="33" y="69" width="14" height="7" fill={color} stroke="none" />
        </svg>
      )

    case 'head_arrow':
      return (
        <svg viewBox="0 0 72 80" width="100%" height="100%">
          <line x1="22" y1="70" x2="22" y2="18" stroke={color} strokeWidth="5" />
          <polygon points="22,6 11,23 33,23" fill={color} />
          <line x1="10" y1="72" x2="34" y2="72" stroke={color} strokeWidth="3.5" />
          <text x="51" y="48" textAnchor="middle" fill={color} fontSize="26" fontWeight="900" fontFamily="Arial, sans-serif">H</text>
        </svg>
      )

    case 'flow_arrow':
      return (
        <svg viewBox="0 0 110 60" width="100%" height="100%">
          <line x1="10" y1="22" x2="78" y2="22" stroke={color} strokeWidth="5" />
          <polygon points="96,22 75,11 75,33" fill={color} />
          <text x="50" y="51" textAnchor="middle" fill={color} fontSize="22" fontWeight="900" fontFamily="Arial, sans-serif">Q max</text>
        </svg>
      )

    case 'warranty_12m':
      return (
        <svg viewBox="0 0 100 100" width="100%" height="100%">
          <path d="M50 6 L88 20 V48 C88 73 71 88 50 95 C29 88 12 73 12 48 V20 Z" fill="none" stroke={color} strokeWidth="4" />
          <path d="M50 13 L81 25 V48 C81 68 67 81 50 88 C33 81 19 68 19 48 V25 Z" fill={color} fillOpacity="0.08" />
          <text x="50" y="48" textAnchor="middle" fill={color} fontSize="26" fontWeight="900" fontFamily="Arial, sans-serif">12M</text>
          <text x="50" y="66" textAnchor="middle" fill={color} fontSize="10.5" fontWeight="800" fontFamily="Arial, sans-serif">WARRANTY</text>
        </svg>
      )

    case 'fire_pccc_pro':
      return (
        <svg viewBox="0 0 150 64" width="100%" height="100%">
          <rect x="3" y="3" width="144" height="58" rx="6" fill={color} />
          <rect x="8" y="8" width="134" height="48" rx="3" fill="none" stroke="#fde047" strokeWidth="2" />
          <text x="75" y="37" textAnchor="middle" fill="#ffffff" fontSize="22" fontWeight="900" fontFamily="Arial, sans-serif" letterSpacing="1.5">FIRE PUMP</text>
          <text x="75" y="51" textAnchor="middle" fill="#fde047" fontSize="9.5" fontWeight="800" fontFamily="Arial, sans-serif" letterSpacing="2">PCCC STANDARD</text>
        </svg>
      )

    // ── 2. GIÁNG SINH / NOEL VECTOR ORNAMENTS ──
    case 'noel_hat':
      return (
        <svg viewBox="0 0 120 96" width="100%" height="100%">
          <path d="M18,72 C24,28 58,10 96,24 C84,36 78,48 86,62 L20,74 Z" fill={color} />
          <circle cx="99" cy="27" r="12" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="10" y="64" width="76" height="20" rx="10" fill="#ffffff" stroke="#cbd5e1" strokeWidth="2" />
        </svg>
      )

    case 'noel_snowflake':
      return (
        <svg viewBox="0 0 100 100" width="100%" height="100%" stroke={color} strokeLinecap="round" fill="none">
          {[0, 60, 120].map((deg) => (
            <g key={deg} transform={`rotate(${deg} 50 50)`}>
              <line x1="50" y1="8" x2="50" y2="92" strokeWidth="3.2" />
              <polyline points="40,18 50,26 60,18" strokeWidth="2.5" />
              <polyline points="37,30 50,40 63,30" strokeWidth="2.2" />
              <polyline points="40,82 50,74 60,82" strokeWidth="2.5" />
              <polyline points="37,70 50,60 63,70" strokeWidth="2.2" />
            </g>
          ))}
          <circle cx="50" cy="50" r="6" fill="#ffffff" stroke={color} strokeWidth="2.8" />
        </svg>
      )

    case 'noel_pine':
      return (
        <svg viewBox="0 0 96 116" width="100%" height="100%">
          <rect x="41" y="92" width="14" height="18" rx="2" fill="#78350f" />
          <polygon points="48,14 18,50 78,50" fill={color} />
          <polygon points="48,34 12,72 84,72" fill={color} />
          <polygon points="48,54 6,95 90,95" fill={color} />
          <polygon points="48,2 51,10 60,10 53,15 55,23 48,18 41,23 43,15 36,10 45,10" fill="#eab308" />
          <circle cx="36" cy="63" r="4" fill="#ef4444" />
          <circle cx="60" cy="67" r="4" fill="#fde047" />
          <circle cx="30" cy="84" r="4.5" fill="#fde047" />
          <circle cx="55" cy="83" r="4.5" fill="#ef4444" />
          <circle cx="68" cy="86" r="3.5" fill="#38bdf8" />
        </svg>
      )

    case 'noel_wreath':
      return (
        <svg viewBox="0 0 100 100" width="100%" height="100%">
          <circle cx="50" cy="52" r="33" fill="none" stroke={color} strokeWidth="15" strokeDasharray="10 3" />
          <circle cx="50" cy="52" r="33" fill="none" stroke="#166534" strokeWidth="7" strokeDasharray="6 7" />
          <circle cx="28" cy="36" r="3.5" fill="#dc2626" />
          <circle cx="72" cy="36" r="3.5" fill="#dc2626" />
          <circle cx="22" cy="62" r="3.5" fill="#eab308" />
          <circle cx="78" cy="62" r="3.5" fill="#eab308" />
          <circle cx="50" cy="85" r="3.5" fill="#dc2626" />
          <path d="M50,18 L34,10 C30,18 34,26 50,22 Z" fill="#dc2626" />
          <path d="M50,18 L66,10 C70,18 66,26 50,22 Z" fill="#dc2626" />
          <path d="M46,21 L38,36 L47,33 Z" fill="#b91c1c" />
          <path d="M54,21 L62,36 L53,33 Z" fill="#b91c1c" />
          <circle cx="50" cy="20" r="4.5" fill="#eab308" />
        </svg>
      )

    case 'noel_bells':
      return (
        <svg viewBox="0 0 100 96" width="100%" height="100%">
          <g transform="rotate(-16 36 54)">
            <path d="M36,24 C22,24 18,42 16,66 L56,66 C54,42 50,24 36,24 Z" fill={color} stroke="#92400e" strokeWidth="2" />
            <circle cx="36" cy="70" r="6" fill="#92400e" />
          </g>
          <g transform="rotate(16 64 54)">
            <path d="M64,24 C50,24 46,42 44,66 L84,66 C82,42 78,24 64,24 Z" fill="#facc15" stroke="#92400e" strokeWidth="2" />
            <circle cx="64" cy="70" r="6" fill="#92400e" />
          </g>
          <path d="M50,22 L32,12 C28,20 34,28 50,25 Z" fill="#dc2626" />
          <path d="M50,22 L68,12 C72,20 66,28 50,25 Z" fill="#dc2626" />
          <circle cx="50" cy="23" r="5" fill="#b91c1c" />
        </svg>
      )

    case 'noel_bauble':
      return (
        <svg viewBox="0 0 80 100" width="100%" height="100%">
          <line x1="40" y1="2" x2="40" y2="18" stroke="#94a3b8" strokeWidth="2.5" />
          <rect x="31" y="16" width="18" height="10" rx="2" fill="#eab308" />
          <circle cx="40" cy="58" r="34" fill={color} />
          <path d="M8,52 Q40,66 72,52" fill="none" stroke="#fde047" strokeWidth="3.5" />
          <path d="M10,64 Q40,78 70,64" fill="none" stroke="#ffffff" strokeWidth="2" strokeOpacity="0.8" />
          <circle cx="27" cy="42" r="5" fill="#ffffff" fillOpacity="0.35" />
        </svg>
      )

    case 'noel_gift':
      return (
        <svg viewBox="0 0 90 94" width="100%" height="100%">
          <rect x="12" y="36" width="66" height="52" rx="4" fill={color} />
          <rect x="8" y="24" width="74" height="15" rx="3" fill="#b91c1c" />
          <rect x="39" y="24" width="12" height="64" fill="#facc15" />
          <rect x="12" y="56" width="66" height="10" fill="#facc15" />
          <path d="M45,24 C30,8 18,16 28,24 Z" fill="#eab308" />
          <path d="M45,24 C60,8 72,16 62,24 Z" fill="#eab308" />
        </svg>
      )

    case 'noel_cane':
      return (
        <svg viewBox="0 0 72 100" width="100%" height="100%">
          <path d="M48,88 V32 A16,16 0 0,0 16,32 V40" fill="none" stroke="#ffffff" strokeWidth="14" strokeLinecap="round" />
          <path d="M48,88 V32 A16,16 0 0,0 16,32 V40" fill="none" stroke={color} strokeWidth="14" strokeDasharray="10 10" strokeLinecap="butt" />
          <path d="M48,88 V32 A16,16 0 0,0 16,32 V40" fill="none" stroke="#cbd5e1" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      )

    case 'noel_reindeer':
      return (
        <svg viewBox="0 0 96 100" width="100%" height="100%">
          <g stroke={color} strokeWidth="4.5" strokeLinecap="round" fill="none">
            <path d="M36,42 C24,28 18,14 20,8 M24,24 L10,20 M28,32 L16,32" />
            <path d="M60,42 C72,28 78,14 76,8 M72,24 L86,20 M68,32 L80,32" />
          </g>
          <ellipse cx="48" cy="60" rx="20" ry="24" fill={color} />
          <circle cx="40" cy="54" r="2.8" fill="#ffffff" />
          <circle cx="56" cy="54" r="2.8" fill="#ffffff" />
          <circle cx="48" cy="70" r="7" fill="#dc2626" />
        </svg>
      )

    case 'noel_star':
      return (
        <svg viewBox="0 0 100 100" width="100%" height="100%">
          <polygon points="50,2 57,38 94,50 57,62 50,98 43,62 6,50 43,38" fill={color} />
          <polygon points="50,20 55,45 80,50 55,55 50,80 45,55 20,50 45,45" fill="#fef9c3" />
        </svg>
      )

    case 'noel_banner':
      return (
        <svg viewBox="0 0 220 60" width="100%" height="100%">
          <rect x="4" y="8" width="212" height="44" rx="22" fill={color} stroke="#eab308" strokeWidth="3" />
          <text x="110" y="36" textAnchor="middle" fill="#ffffff" fontSize="18" fontWeight="900" fontFamily="Georgia, serif" letterSpacing="1.5">MERRY CHRISTMAS</text>
        </svg>
      )

    // ── 3. TẾT NGUYÊN ĐÁN & LỄ HỘI ──
    case 'tet_mai':
      return (
        <svg viewBox="0 0 100 100" width="100%" height="100%">
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse key={deg} cx="50" cy="24" rx="15" ry="20" fill={color} stroke="#ca8a04" strokeWidth="1.5" transform={`rotate(${deg} 50 50)`} />
          ))}
          <circle cx="50" cy="50" r="9" fill="#b45309" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <circle key={deg} cx="50" cy="35" r="2.2" fill="#dc2626" transform={`rotate(${deg} 50 50)`} />
          ))}
        </svg>
      )

    case 'tet_dao':
      return (
        <svg viewBox="0 0 100 100" width="100%" height="100%">
          {[0, 72, 144, 216, 288].map((deg) => (
            <path key={deg} d="M50,50 C34,34 35,12 50,8 C65,12 66,34 50,50 Z" fill={color} fillOpacity="0.9" transform={`rotate(${deg} 50 50)`} />
          ))}
          <circle cx="50" cy="50" r="8" fill="#fde047" />
          <circle cx="50" cy="50" r="4" fill="#be123c" />
        </svg>
      )

    case 'tet_branch_mai':
      return (
        <svg viewBox="0 0 160 96" width="100%" height="100%">
          <path d="M6,82 Q55,55 95,46 T152,18" fill="none" stroke="#5c2d16" strokeWidth="5" strokeLinecap="round" />
          <path d="M68,54 Q88,72 115,74" fill="none" stroke="#5c2d16" strokeWidth="3.2" strokeLinecap="round" />
          {[
            { x: 48, y: 58, s: 0.34 },
            { x: 96, y: 42, s: 0.42 },
            { x: 138, y: 22, s: 0.32 },
            { x: 108, y: 72, s: 0.28 }
          ].map((f, idx) => (
            <g key={idx} transform={`translate(${f.x}, ${f.y}) scale(${f.s}) translate(-50, -50)`}>
              {[0, 72, 144, 216, 288].map((deg) => (
                <ellipse key={deg} cx="50" cy="24" rx="16" ry="21" fill={color} transform={`rotate(${deg} 50 50)`} />
              ))}
              <circle cx="50" cy="50" r="10" fill="#dc2626" />
            </g>
          ))}
        </svg>
      )

    case 'tet_lantern':
      return (
        <svg viewBox="0 0 88 124" width="100%" height="100%">
          <line x1="44" y1="0" x2="44" y2="16" stroke="#eab308" strokeWidth="3" />
          <ellipse cx="44" cy="54" rx="34" ry="36" fill={color} stroke="#eab308" strokeWidth="2.5" />
          <ellipse cx="44" cy="54" rx="20" ry="36" fill="none" stroke="#fde047" strokeWidth="1.6" strokeOpacity="0.8" />
          <rect x="28" y="14" width="32" height="8" rx="2" fill="#eab308" />
          <rect x="28" y="86" width="32" height="8" rx="2" fill="#eab308" />
          <line x1="36" y1="94" x2="36" y2="120" stroke="#eab308" strokeWidth="2.5" />
          <line x1="44" y1="94" x2="44" y2="124" stroke="#eab308" strokeWidth="3" />
          <line x1="52" y1="94" x2="52" y2="120" stroke="#eab308" strokeWidth="2.5" />
        </svg>
      )

    case 'tet_lixi':
      return (
        <svg viewBox="0 0 80 108" width="100%" height="100%">
          <rect x="8" y="8" width="64" height="92" rx="6" fill={color} stroke="#eab308" strokeWidth="2.5" />
          <path d="M8,28 Q40,52 72,28" fill="none" stroke="#fde047" strokeWidth="2.5" />
          <circle cx="40" cy="52" r="15" fill="#eab308" />
          <rect x="35" y="47" width="10" height="10" fill={color} />
          <text x="40" y="86" textAnchor="middle" fill="#fde047" fontSize="13" fontWeight="900" fontFamily="Georgia, serif">TÀI LỘC</text>
        </svg>
      )

    case 'tet_coin':
      return (
        <svg viewBox="0 0 90 90" width="100%" height="100%">
          <circle cx="45" cy="45" r="40" fill={color} stroke="#92400e" strokeWidth="3" />
          <circle cx="45" cy="45" r="33" fill="none" stroke="#fef08a" strokeWidth="1.8" />
          <rect x="33" y="33" width="24" height="24" rx="2" fill="#ffffff" stroke="#92400e" strokeWidth="3" />
        </svg>
      )

    case 'tet_firecracker':
      return (
        <svg viewBox="0 0 70 130" width="100%" height="100%">
          <line x1="35" y1="4" x2="35" y2="118" stroke="#eab308" strokeWidth="3" />
          {[18, 38, 58, 78, 98].map((y, i) => (
            <g key={y} transform={i % 2 === 0 ? `translate(10, ${y}) rotate(-22)` : `translate(38, ${y}) rotate(22)`}>
              <rect x="0" y="0" width="22" height="10" rx="2" fill={color} stroke="#fde047" strokeWidth="1.5" />
            </g>
          ))}
          <polygon points="35,128 27,114 43,114" fill="#eab308" />
        </svg>
      )

    case 'tet_fan':
      return (
        <svg viewBox="0 0 120 76" width="100%" height="100%">
          <path d="M10,66 A52,52 0 0,1 110,66 L60,66 Z" fill={color} stroke="#eab308" strokeWidth="3" />
          {[-60, -36, -12, 12, 36, 60].map((deg) => (
            <line key={deg} x1="60" y1="66" x2="60" y2="16" stroke="#fde047" strokeWidth="1.5" strokeOpacity="0.8" transform={`rotate(${deg} 60 66)`} />
          ))}
          <circle cx="60" cy="66" r="7" fill="#eab308" />
        </svg>
      )

    case 'tet_cloud':
      return (
        <svg viewBox="0 0 140 68" width="100%" height="100%" fill="none" stroke={color} strokeWidth="4" strokeLinecap="round">
          <path d="M16,48 C6,48 6,32 18,32 C18,16 42,12 50,24 C60,8 92,10 96,28 C114,24 126,38 116,48 Z" fill={color} fillOpacity="0.14" />
          <path d="M36,56 H128" strokeWidth="3" />
        </svg>
      )

    case 'tet_lotus':
      return (
        <svg viewBox="0 0 110 86" width="100%" height="100%">
          <path d="M55,12 C42,32 42,58 55,74 C68,58 68,32 55,12 Z" fill={color} />
          <path d="M55,74 C32,64 22,42 28,24 C42,34 48,52 55,74 Z" fill={color} fillOpacity="0.82" />
          <path d="M55,74 C78,64 88,42 82,24 C68,34 62,52 55,74 Z" fill={color} fillOpacity="0.82" />
          <path d="M55,74 C24,74 10,58 10,42 C28,46 42,58 55,74 Z" fill={color} fillOpacity="0.62" />
          <path d="M55,74 C86,74 100,58 100,42 C82,46 68,58 55,74 Z" fill={color} fillOpacity="0.62" />
        </svg>
      )

    case 'tet_banner':
      return (
        <svg viewBox="0 0 230 62" width="100%" height="100%">
          <polygon points="16,8 214,8 226,31 214,54 16,54 4,31" fill={color} stroke="#eab308" strokeWidth="3" />
          <text x="115" y="37" textAnchor="middle" fill="#fde047" fontSize="16.5" fontWeight="900" fontFamily="Arial, sans-serif" letterSpacing="1">CHÚC MỪNG NĂM MỚI</text>
        </svg>
      )

    // ── 4. SỰ KIỆN, KHUYẾN MÃI & XUẤT XỨ ──
    case 'ev_sale_tag':
      return (
        <svg viewBox="0 0 130 66" width="100%" height="100%">
          <polygon points="6,8 106,8 126,33 106,58 6,58" fill={color} />
          <circle cx="104" cy="33" r="5" fill="#ffffff" />
          <text x="54" y="41" textAnchor="middle" fill="#ffffff" fontSize="24" fontWeight="900" fontFamily="Arial, sans-serif">SALE</text>
        </svg>
      )

    case 'ev_best_seller':
      return (
        <svg viewBox="0 0 100 112" width="100%" height="100%">
          <polygon points="34,72 22,108 42,96 50,108" fill="#b91c1c" />
          <polygon points="66,72 78,108 58,96 50,108" fill="#dc2626" />
          <circle cx="50" cy="44" r="36" fill={color} stroke="#92400e" strokeWidth="3" />
          <circle cx="50" cy="44" r="29" fill="none" stroke="#fef9c3" strokeWidth="1.8" />
          <text x="50" y="42" textAnchor="middle" fill="#ffffff" fontSize="14" fontWeight="900" fontFamily="Arial, sans-serif">TOP 1</text>
          <text x="50" y="57" textAnchor="middle" fill="#fef9c3" fontSize="10" fontWeight="800" fontFamily="Arial, sans-serif">BEST SELLER</text>
        </svg>
      )

    case 'ev_new_badge':
      return (
        <svg viewBox="0 0 120 56" width="100%" height="100%">
          <rect x="3" y="3" width="114" height="50" rx="25" fill={color} />
          <text x="60" y="36" textAnchor="middle" fill="#ffffff" fontSize="23" fontWeight="900" fontFamily="Arial, sans-serif" letterSpacing="2">NEW</text>
        </svg>
      )

    case 'ev_vip_crown':
      return (
        <svg viewBox="0 0 100 78" width="100%" height="100%">
          <polygon points="10,62 6,22 30,40 50,12 70,40 94,22 90,62" fill={color} stroke="#92400e" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="10" y="65" width="80" height="8" rx="3" fill="#92400e" />
        </svg>
      )

    case 'ev_laurel':
      return (
        <svg viewBox="0 0 110 100" width="100%" height="100%" fill="none" stroke={color}>
          <path d="M55,86 C25,80 14,52 24,18" strokeWidth="4" strokeLinecap="round" />
          <path d="M55,86 C85,80 96,52 86,18" strokeWidth="4" strokeLinecap="round" />
          <polygon points="55,22 59,34 72,34 62,42 66,54 55,46 44,54 48,42 38,34 51,34" fill={color} stroke="none" />
          <line x1="42" y1="89" x2="68" y2="89" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      )

    case 'ev_flash_deal':
      return (
        <svg viewBox="0 0 180 60" width="100%" height="100%">
          <rect x="3" y="6" width="174" height="48" rx="8" fill={color} />
          <polygon points="28,12 14,33 26,33 22,49 38,27 26,27" fill="#fde047" />
          <text x="104" y="37" textAnchor="middle" fill="#ffffff" fontSize="19" fontWeight="900" fontFamily="Arial, sans-serif">GIÁ ƯU ĐÃI</text>
        </svg>
      )

    case 'flag_vn':
      return (
        <svg viewBox="0 0 90 60" width="100%" height="100%">
          <rect width="90" height="60" rx="4" fill="#da251d" />
          <polygon points="45,13 49.5,27 64,27 52.2,35.6 56.7,49.5 45,41 33.3,49.5 37.8,35.6 26,27 40.5,27" fill="#ffff00" />
        </svg>
      )

    case 'flag_it':
      return (
        <svg viewBox="0 0 90 60" width="100%" height="100%">
          <rect width="30" height="60" fill="#009246" />
          <rect x="30" width="30" height="60" fill="#ffffff" />
          <rect x="60" width="30" height="60" fill="#ce2b37" />
          <rect x="0.8" y="0.8" width="88.4" height="58.4" rx="3" fill="none" stroke="#94a3b8" strokeWidth="1.6" />
        </svg>
      )

    case 'flag_jp':
      return (
        <svg viewBox="0 0 90 60" width="100%" height="100%">
          <rect width="90" height="60" rx="3" fill="#ffffff" stroke="#94a3b8" strokeWidth="1.6" />
          <circle cx="45" cy="30" r="17" fill="#bc002d" />
        </svg>
      )

    case 'flag_de':
      return (
        <svg viewBox="0 0 90 60" width="100%" height="100%">
          <rect width="90" height="20" fill="#000000" />
          <rect y="20" width="90" height="20" fill="#dd0000" />
          <rect y="40" width="90" height="20" fill="#ffce00" />
          <rect x="0.8" y="0.8" width="88.4" height="58.4" rx="3" fill="none" stroke="#94a3b8" strokeWidth="1.4" />
        </svg>
      )

    case 'origin_it_tag':
      return (
        <svg viewBox="0 0 200 54" width="100%" height="100%">
          <rect x="2" y="2" width="196" height="50" rx="6" fill="#ffffff" stroke={color} strokeWidth="2.8" />
          <rect x="8" y="8" width="12" height="38" fill="#009246" />
          <rect x="20" y="8" width="12" height="38" fill="#f1f5f9" />
          <rect x="32" y="8" width="12" height="38" fill="#ce2b37" />
          <text x="122" y="33" textAnchor="middle" fill={color} fontSize="14.5" fontWeight="900" fontFamily="Arial, sans-serif" letterSpacing="1">ITALY STANDARD</text>
        </svg>
      )

    case 'origin_tw_tag':
      return (
        <svg viewBox="0 0 200 54" width="100%" height="100%">
          <rect x="2" y="2" width="196" height="50" rx="6" fill={color} />
          <rect x="6" y="6" width="188" height="42" rx="4" fill="none" stroke="#ffffff" strokeWidth="1.4" strokeOpacity="0.8" />
          <text x="100" y="33" textAnchor="middle" fill="#ffffff" fontSize="14.5" fontWeight="900" fontFamily="Arial, sans-serif" letterSpacing="1.2">TAIWAN TECHNOLOGY</text>
        </svg>
      )

    default:
      return null
  }
}

export function VectorShapeSvg({ el }) {
  const fill = el.fill || '#eff6ff'
  const fillOp = (el.fillOpacity ?? 85) / 100
  const stroke = el.stroke || '#2563eb'
  const sw = el.strokeWidth ?? 2
  const dash = el.dashed ? '7 5' : undefined

  switch (el.shapeId) {
    case 'line_h':
    case 'line_dash':
      return (
        <svg viewBox="0 0 200 20" preserveAspectRatio="none" width="100%" height="100%">
          <line x1="0" y1="10" x2="200" y2="10" stroke={stroke} strokeWidth={Math.max(1, sw * 2)} strokeDasharray={dash} />
        </svg>
      )
    case 'line_v':
      return (
        <svg viewBox="0 0 20 200" preserveAspectRatio="none" width="100%" height="100%">
          <line x1="10" y1="0" x2="10" y2="200" stroke={stroke} strokeWidth={Math.max(1, sw * 2)} strokeDasharray={dash} />
        </svg>
      )
    case 'arrow_bar':
      return (
        <svg viewBox="0 0 200 50" preserveAspectRatio="none" width="100%" height="100%">
          <line x1="4" y1="25" x2="168" y2="25" stroke={stroke} strokeWidth={Math.max(2, sw * 2.4)} strokeDasharray={dash} />
          <polygon points="200,25 162,7 162,43" fill={stroke} />
        </svg>
      )
    case 'diamond':
      return (
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" width="100%" height="100%">
          <polygon points="50,4 96,50 50,96 4,50" fill={fill} fillOpacity={fillOp} stroke={stroke} strokeWidth={sw * 1.5} strokeDasharray={dash} />
        </svg>
      )
    case 'burst_seal': {
      const pts = []
      const spikes = 12
      for (let i = 0; i < spikes * 2; i++) {
        const r = i % 2 === 0 ? 47 : 37
        const a = (i * Math.PI) / spikes
        pts.push(`${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`)
      }
      return (
        <svg viewBox="0 0 100 100" width="100%" height="100%">
          <polygon points={pts.join(' ')} fill={fill} fillOpacity={fillOp} stroke={stroke} strokeWidth={sw * 1.3} />
        </svg>
      )
    }
    default: {
      const hexToRgba = (hex, alpha) => {
        if (!hex || hex === 'transparent') return 'transparent'
        if (/^#[0-9a-f]{6}$/i.test(hex)) {
          const r = parseInt(hex.slice(1, 3), 16)
          const g = parseInt(hex.slice(3, 5), 16)
          const b = parseInt(hex.slice(5, 7), 16)
          return `rgba(${r},${g},${b},${alpha})`
        }
        return hex
      }
      return (
        <div
          style={{
            width: '100%',
            height: '100%',
            boxSizing: 'border-box',
            backgroundColor: hexToRgba(fill, fillOp),
            border: sw > 0 ? `${sw}px ${el.dashed ? 'dashed' : 'solid'} ${stroke}` : 'none',
            borderRadius: el.shapeId === 'circle' ? '50%' : `${el.radius ?? 8}px`
          }}
        />
      )
    }
  }
}

export function QrCodeGraphic({ value = 'https://maybomchinhhangtt.com', fgColor = '#0f172a', bgColor = '#ffffff' }) {
  const [qrUrl, setQrUrl] = useState('')

  useEffect(() => {
    let cancelled = false
    QRCode.toDataURL(value || 'https://maybomchinhhangtt.com', {
      width: 340,
      margin: 1,
      color: {
        dark: fgColor || '#0f172a',
        light: bgColor || '#ffffff'
      }
    })
      .then((url) => {
        if (!cancelled) setQrUrl(url)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [value, fgColor, bgColor])

  if (!qrUrl) return null
  return (
    <img
      src={qrUrl}
      alt="QR"
      style={{
        width: '100%',
        height: '100%',
        objectFit: 'contain',
        display: 'block',
        borderRadius: 4,
        pointerEvents: 'none'
      }}
    />
  )
}

/**
 * Offscreen white-bg stripper for pasted/uploaded external overlay logos & stickers
 */
function OverlayProcessedImage({ src, removeWhiteBg = false }) {
  const [outUrl, setOutUrl] = useState(src)

  useEffect(() => {
    if (!src || !removeWhiteBg) {
      setOutUrl(src)
      return
    }
    let cancelled = false
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      if (cancelled) return
      try {
        const w = img.naturalWidth || img.width
        const h = img.naturalHeight || img.height
        if (!w || !h) return setOutUrl(src)
        const scale = Math.max(w, h) > 900 ? 900 / Math.max(w, h) : 1
        const cw = Math.max(1, Math.round(w * scale))
        const ch = Math.max(1, Math.round(h * scale))
        const c = document.createElement('canvas')
        c.width = cw
        c.height = ch
        const ctx = c.getContext('2d')
        ctx.drawImage(img, 0, 0, cw, ch)
        const imgData = ctx.getImageData(0, 0, cw, ch)
        const d = imgData.data
        for (let i = 0; i < d.length; i += 4) {
          const r = d[i], g = d[i + 1], b = d[i + 2]
          const minC = Math.min(r, g, b)
          const maxC = Math.max(r, g, b)
          if (minC >= 232 && maxC - minC <= 22) {
            d[i + 3] = 0
          } else if (minC >= 205 && maxC - minC <= 28) {
            d[i + 3] = Math.round(d[i + 3] * ((235 - minC) / 30))
          }
        }
        ctx.putImageData(imgData, 0, 0)
        if (!cancelled) setOutUrl(c.toDataURL('image/png'))
      } catch {
        if (!cancelled) setOutUrl(src)
      }
    }
    img.onerror = () => {
      if (!cancelled) setOutUrl(src)
    }
    img.src = src
    return () => { cancelled = true }
  }, [src, removeWhiteBg])

  return <img src={outUrl || src} alt="" className="pl-custom-img-inner" />
}

/**
 * Interactive Canva Free-Form Layer Element (Text / Sticker / Shape / QR / Image)
 */
export function FreeCanvasElement({
  el,
  isSelected,
  previewZoom = 1,
  cardRef,
  peerRects = [],
  snapEnabled = true,
  onSelect,
  onBeginDrag,
  onLiveUpdate,
  onEndDrag,
  onCommitUpdate,
  onDuplicate,
  onDelete,
  onChangeZ,
  onSnapGuides
}) {
  const [editingText, setEditingText] = useState(false)
  const [draftText, setDraftText] = useState(el.text || '')

  useEffect(() => {
    if (!editingText) setDraftText(el.text || '')
  }, [el.text, editingText])

  if (el.hidden) return null

  const fontOpt = FONT_OPTIONS.find((f) => f.id === el.fontId) || FONT_OPTIONS[0]

  const hexWithOpacity = (hex, opacityPct = 100) => {
    if (!hex || hex === 'transparent' || opacityPct <= 0) return 'transparent'
    if (/^#[0-9a-f]{6}$/i.test(hex)) {
      const r = parseInt(hex.slice(1, 3), 16)
      const g = parseInt(hex.slice(3, 5), 16)
      const b = parseInt(hex.slice(5, 7), 16)
      return `rgba(${r},${g},${b},${Math.max(0, Math.min(1, opacityPct / 100))})`
    }
    return hex
  }

  const startMove = (e) => {
    if (editingText) return
    e.stopPropagation()
    onSelect()
    if (el.locked) return

    const snap = onBeginDrag()
    const startX = e.clientX
    const startY = e.clientY
    const origX = el.x || 0
    const origY = el.y || 0
    const w = el.w || 120
    const h = el.h || 40
    const scaleFactor = previewZoom || 1

    const cardRect = cardRef?.current?.getBoundingClientRect()
    const cardW = cardRect ? cardRect.width / scaleFactor : 0
    const cardH = cardRect ? cardRect.height / scaleFactor : 0

    const onMove = (ev) => {
      let nextX = Math.round(origX + (ev.clientX - startX) / scaleFactor)
      let nextY = Math.round(origY + (ev.clientY - startY) / scaleFactor)
      const guides = { x: null, y: null }

      if (snapEnabled && cardW > 0 && cardH > 0 && !ev.altKey) {
        const SNAP = 4
        const myCenterX = nextX + w / 2
        const myCenterY = nextY + h / 2

        if (Math.abs(myCenterX - cardW / 2) <= SNAP) {
          nextX = Math.round(cardW / 2 - w / 2)
          guides.x = Math.round(cardW / 2)
        }
        if (Math.abs(myCenterY - cardH / 2) <= SNAP) {
          nextY = Math.round(cardH / 2 - h / 2)
          guides.y = Math.round(cardH / 2)
        }

        for (const p of peerRects) {
          if (p.id === el.id) continue
          const pCx = p.x + p.w / 2
          const pCy = p.y + p.h / 2
          if (guides.x === null) {
            if (Math.abs(nextX - p.x) <= SNAP) { nextX = p.x; guides.x = p.x }
            else if (Math.abs(myCenterX - pCx) <= SNAP) { nextX = Math.round(pCx - w / 2); guides.x = Math.round(pCx) }
            else if (Math.abs(nextX + w - (p.x + p.w)) <= SNAP) { nextX = p.x + p.w - w; guides.x = p.x + p.w }
          }
          if (guides.y === null) {
            if (Math.abs(nextY - p.y) <= SNAP) { nextY = p.y; guides.y = p.y }
            else if (Math.abs(myCenterY - pCy) <= SNAP) { nextY = Math.round(pCy - h / 2); guides.y = Math.round(pCy) }
            else if (Math.abs(nextY + h - (p.y + p.h)) <= SNAP) { nextY = p.y + p.h - h; guides.y = p.y + p.h }
          }
        }
      }

      if (onSnapGuides) onSnapGuides(guides)
      onLiveUpdate({ x: nextX, y: nextY })
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      if (onSnapGuides) onSnapGuides({ x: null, y: null })
      onEndDrag(snap)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const startResize = (e, corner) => {
    e.stopPropagation()
    onSelect()
    if (el.locked) return

    const snap = onBeginDrag()
    const startX = e.clientX
    const startY = e.clientY
    const origX = el.x || 0
    const origY = el.y || 0
    const origW = el.w || 120
    const origH = el.h || 40
    const origFontSize = el.fontSize || 14
    const scaleFactor = previewZoom || 1

    const onMove = (ev) => {
      const dx = (ev.clientX - startX) / scaleFactor
      const dy = (ev.clientY - startY) / scaleFactor

      let nx = origX
      let ny = origY
      let nw = origW
      let nh = origH

      if (corner.includes('e')) nw = Math.max(18, Math.round(origW + dx))
      if (corner.includes('s')) nh = Math.max(14, Math.round(origH + dy))
      if (corner.includes('w')) {
        const d = Math.min(origW - 18, Math.round(dx))
        nx = origX + d
        nw = origW - d
      }
      if (corner.includes('n')) {
        const d = Math.min(origH - 14, Math.round(dy))
        ny = origY + d
        nh = origH - d
      }

      const patch = { x: nx, y: ny, w: nw, h: nh }
      if (el.type === 'text' && corner.length === 2 && ev.shiftKey) {
        const ratio = nw / Math.max(1, origW)
        patch.fontSize = Math.max(7, Math.min(72, Math.round(origFontSize * ratio * 10) / 10))
      }
      onLiveUpdate(patch)
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      onEndDrag(snap)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const startRotate = (e) => {
    e.stopPropagation()
    onSelect()
    if (el.locked) return
    const snap = onBeginDrag()
    const rect = e.currentTarget.parentElement.getBoundingClientRect()
    const cx = rect.left + rect.width / 2
    const cy = rect.top + rect.height / 2

    const onMove = (ev) => {
      const rad = Math.atan2(ev.clientY - cy, ev.clientX - cx)
      let deg = Math.round((rad * 180) / Math.PI + 90)
      if (deg > 180) deg -= 360
      if (!ev.altKey) {
        for (const snapDeg of [-180, -135, -90, -45, 0, 45, 90, 135, 180]) {
          if (Math.abs(deg - snapDeg) <= 4) {
            deg = snapDeg
            break
          }
        }
      }
      onLiveUpdate({ rotate: deg })
    }

    const onUp = () => {
      window.removeEventListener('mousemove', onMove)
      window.removeEventListener('mouseup', onUp)
      onEndDrag(snap)
    }
    window.addEventListener('mousemove', onMove)
    window.addEventListener('mouseup', onUp)
  }

  const commitInlineText = () => {
    setEditingText(false)
    if (draftText !== el.text) {
      onCommitUpdate({ text: draftText })
    }
  }

  return (
    <div
      className={`pl-custom-el ${isSelected ? 'is-active' : ''} ${el.locked ? 'is-locked' : ''}`}
      style={{
        left: `${el.x || 0}px`,
        top: `${el.y || 0}px`,
        width: `${el.w || 120}px`,
        height: `${el.h || 40}px`,
        transform: el.rotate ? `rotate(${el.rotate}deg)` : undefined,
        opacity: (el.opacity ?? 100) / 100,
        zIndex: el.z ?? 8
      }}
      onMouseDown={startMove}
      onClick={(e) => {
        e.stopPropagation()
        onSelect()
      }}
      onDoubleClick={(e) => {
        if (el.type === 'text' && !el.locked) {
          e.stopPropagation()
          setDraftText(el.text || '')
          setEditingText(true)
        }
      }}
    >
      {/* 1. TEXT LAYER */}
      {el.type === 'text' && (
        <div
          className="pl-custom-text-inner"
          style={{
            fontFamily: fontOpt.family,
            fontSize: `${el.fontSize || 13}px`,
            fontWeight: el.fontWeight || 700,
            fontStyle: el.italic ? 'italic' : 'normal',
            textDecoration: el.underline ? 'underline' : 'none',
            textTransform: el.uppercase ? 'uppercase' : 'none',
            letterSpacing: el.letterSpacing ? `${el.letterSpacing}px` : undefined,
            color: el.color || '#0f172a',
            backgroundColor: hexWithOpacity(el.bgColor, el.bgOpacity ?? 0),
            border: el.borderWidth > 0 ? `${el.borderWidth}px solid ${el.borderColor || el.color || '#0f172a'}` : 'none',
            borderRadius: `${el.borderRadius ?? 6}px`,
            justifyContent: el.align === 'left' ? 'flex-start' : el.align === 'right' ? 'flex-end' : 'center',
            textAlign: el.align || 'center',
            padding: '2px 6px'
          }}
        >
          {editingText ? (
            <textarea
              autoFocus
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              onBlur={commitInlineText}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  setEditingText(false)
                  setDraftText(el.text || '')
                } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                  commitInlineText()
                }
              }}
              onMouseDown={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                height: '100%',
                font: 'inherit',
                color: 'inherit',
                textAlign: 'inherit',
                textTransform: 'inherit',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                resize: 'none',
                padding: 0,
                margin: 0
              }}
            />
          ) : (
            el.text || 'Nhập chữ...'
          )}
        </div>
      )}

      {/* 2. VECTOR STICKER LAYER */}
      {el.type === 'sticker' && (
        <VectorStickerSvg iconId={el.iconId} color={el.color || '#1e3a8a'} />
      )}

      {/* 3. SHAPE / LINE LAYER */}
      {el.type === 'shape' && (
        <VectorShapeSvg el={el} />
      )}

      {/* 4. QR CODE LAYER */}
      {el.type === 'qr' && (
        <div
          style={{
            width: '100%',
            height: '100%',
            padding: 3,
            boxSizing: 'border-box',
            background: el.bgColor || '#ffffff',
            border: el.borderWidth > 0 ? `${el.borderWidth}px solid ${el.color || '#0f172a'}` : '1px solid #cbd5e1',
            borderRadius: 6
          }}
        >
          <QrCodeGraphic value={el.qrValue} fgColor={el.color || '#0f172a'} bgColor={el.bgColor || '#ffffff'} />
        </div>
      )}

      {/* 5. EXTRA OVERLAY IMAGE / LOGO LAYER */}
      {el.type === 'image' && el.src && (
        <div
          style={{
            width: '100%',
            height: '100%',
            backgroundColor: el.opaqueBg ? (el.bgColor || '#ffffff') : 'transparent',
            borderRadius: `${el.borderRadius ?? 0}px`,
            padding: el.opaqueBg ? '2px 4px' : 0,
            boxSizing: 'border-box',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden'
          }}
        >
          <OverlayProcessedImage src={el.src} removeWhiteBg={Boolean(el.removeWhiteBg)} />
        </div>
      )}

      {/* SELECTION HANDLES + FLOATING QUICK BAR */}
      {isSelected && (
        <>
          {!el.locked && (
            <>
              <div className="pl-rotate-handle pl-no-print" onMouseDown={startRotate} title="Kéo để xoay góc">⟳</div>
              <div className="pl-resize-handle nw pl-no-print" onMouseDown={(e) => startResize(e, 'nw')} />
              <div className="pl-resize-handle ne pl-no-print" onMouseDown={(e) => startResize(e, 'ne')} />
              <div className="pl-resize-handle sw pl-no-print" onMouseDown={(e) => startResize(e, 'sw')} />
              <div className="pl-resize-handle se pl-no-print" onMouseDown={(e) => startResize(e, 'se')} />
              <div className="pl-resize-handle e pl-no-print" onMouseDown={(e) => startResize(e, 'e')} />
              <div className="pl-resize-handle s pl-no-print" onMouseDown={(e) => startResize(e, 's')} />
            </>
          )}

          <div className="pl-img-mini-bar pl-no-print" onMouseDown={(e) => e.stopPropagation()}>
            {el.type === 'text' && !el.locked && (
              <button type="button" onClick={() => setEditingText(true)} title="Sửa chữ">Sửa</button>
            )}
            {el.type === 'image' && (
              <button
                type="button"
                onClick={() => onCommitUpdate({ removeWhiteBg: !el.removeWhiteBg })}
                title="Tự tách nền trắng của ảnh dán đè"
                style={{ color: el.removeWhiteBg ? '#86efac' : '#ffffff' }}
              >
                Tách nền
              </button>
            )}
            <button type="button" onClick={() => onChangeZ(1)} title="Đưa lên 1 lớp">↑</button>
            <button type="button" onClick={() => onChangeZ(-1)} title="Đưa xuống 1 lớp">↓</button>
            <button type="button" onClick={onDuplicate} title="Nhân bản (Ctrl+D)">Nhân bản</button>
            <button
              type="button"
              onClick={() => onCommitUpdate({ locked: !el.locked })}
              title={el.locked ? 'Mở khóa' : 'Khóa vị trí'}
            >
              {el.locked ? 'Mở khóa' : 'Khóa'}
            </button>
            <button type="button" onClick={onDelete} title="Xóa (Delete)" style={{ color: '#fca5a5' }}>Xóa</button>
          </div>
        </>
      )}
    </div>
  )
}
