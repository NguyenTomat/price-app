import React from 'react'

export const BG_CATEGORIES = [
  { id: 'all', label: 'Tất cả' },
  { id: 'clean', label: 'Sạch & Studio' },
  { id: 'metal', label: 'Kim loại & Mác' },
  { id: 'fluid', label: 'Sóng thủy lực' },
  { id: 'tech', label: 'Cơ khí & Tech' },
  { id: 'frame', label: 'Khung & Góc Pro' },
  { id: 'gradient', label: 'Chuyển sắc' },
  { id: 'pccc', label: 'PCCC & Cảnh báo' },
  { id: 'dark', label: 'Tối VIP' }
]

export const CARD_BG_PRESETS = [
  // ── 1. CLEAN & STUDIO (10) ──
  { id: 'white', cat: 'clean', label: 'Trắng tinh', style: { background: '#ffffff' } },
  {
    id: 'studio_light',
    cat: 'clean',
    label: 'Studio Sáng',
    style: { background: 'radial-gradient(circle at 74% 56%, #ffffff 0%, #f1f5f9 58%, #e2e8f0 100%)' }
  },
  {
    id: 'pearl',
    cat: 'clean',
    label: 'Xám Ngọc Trai',
    style: { background: 'linear-gradient(160deg, #ffffff 0%, #f8fafc 48%, #eef2f6 100%)' }
  },
  {
    id: 'ivory_warm',
    cat: 'clean',
    label: 'Kem Ngà Ấm',
    style: { background: 'linear-gradient(145deg, #ffffff 0%, #fffdf7 55%, #f5efe0 100%)' }
  },
  {
    id: 'dots',
    cat: 'clean',
    label: 'Chấm bi mịn',
    style: { background: '#ffffff' },
    svgType: 'dots',
    defaultColor: '#1e3a8a'
  },
  {
    id: 'grid',
    cat: 'clean',
    label: 'Lưới kỹ thuật',
    style: { background: '#f8fafc' },
    svgType: 'grid',
    defaultColor: '#2563eb'
  },
  {
    id: 'fine_graph',
    cat: 'clean',
    label: 'Kẻ ô ly mịn',
    style: { background: '#ffffff' },
    svgType: 'fine_graph',
    defaultColor: '#64748b'
  },
  {
    id: 'iso_grid',
    cat: 'clean',
    label: 'Lưới Isometric',
    style: { background: '#ffffff' },
    svgType: 'iso_grid',
    defaultColor: '#3b82f6'
  },
  {
    id: 'cross_plus',
    cat: 'clean',
    label: 'Chữ thập mảnh',
    style: { background: '#fcfdff' },
    svgType: 'cross_plus',
    defaultColor: '#2563eb'
  },
  {
    id: 'silk_diagonal',
    cat: 'clean',
    label: 'Lụa chéo mịn',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)' },
    svgType: 'silk_diag',
    defaultColor: '#94a3b8'
  },

  // ── 2. METALLIC & NAMEPLATE (14) ──
  {
    id: 'silver',
    cat: 'metal',
    label: 'Nhôm bạc 45°',
    style: { background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 32%, #ffffff 55%, #cbd5e1 100%)' }
  },
  {
    id: 'inox_h',
    cat: 'metal',
    label: 'Inox xước ngang',
    style: { background: 'linear-gradient(180deg, #ffffff 0%, #e2e8f0 22%, #f8fafc 50%, #cbd5e1 78%, #f1f5f9 100%)' },
    svgType: 'stripe_h',
    defaultColor: '#0f172a'
  },
  {
    id: 'inox_v',
    cat: 'metal',
    label: 'Inox xước dọc',
    style: { background: 'linear-gradient(90deg, #f8fafc 0%, #cbd5e1 24%, #ffffff 52%, #dce4ee 78%, #cbd5e1 100%)' },
    svgType: 'stripe_v',
    defaultColor: '#0f172a'
  },
  {
    id: 'titanium',
    cat: 'metal',
    label: 'Thép Titan',
    style: { background: 'linear-gradient(135deg, #e2e8f0 0%, #94a3b8 48%, #cbd5e1 76%, #f1f5f9 100%)' }
  },
  {
    id: 'platinum_3d',
    cat: 'metal',
    label: 'Bạch kim 3D',
    style: { background: 'linear-gradient(125deg, #f1f5f9 0%, #ffffff 28%, #dbe4f0 52%, #ffffff 74%, #cbd5e1 100%)' }
  },
  {
    id: 'chrome_shine',
    cat: 'metal',
    label: 'Chrome Phản Quang',
    style: { background: 'linear-gradient(112deg, #e2e8f0 0%, #ffffff 22%, #94a3b8 44%, #ffffff 62%, #e2e8f0 100%)' }
  },
  {
    id: 'silver_glow',
    cat: 'metal',
    label: 'Hào quang bạc',
    style: { background: 'radial-gradient(circle at 72% 55%, #ffffff 0%, #e2e8f0 55%, #cbd5e1 100%)' }
  },
  {
    id: 'gold',
    cat: 'metal',
    label: 'Nhũ vàng đồng',
    style: { background: 'linear-gradient(135deg, #fffdf5 0%, #fef3c7 45%, #fde68a 82%, #fef9c3 100%)' }
  },
  {
    id: 'champagne',
    cat: 'metal',
    label: 'Vàng Champagne',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #faf5eb 46%, #efe2c4 100%)' }
  },
  {
    id: 'brass_plate',
    cat: 'metal',
    label: 'Đồng Thau Xước',
    style: { background: 'linear-gradient(135deg, #fef9c3 0%, #fde047 28%, #fef08a 58%, #eab308 100%)' },
    svgType: 'stripe_h',
    defaultColor: '#713f12'
  },
  {
    id: 'copper_metal',
    cat: 'metal',
    label: 'Đồng Đỏ Ánh Kim',
    style: { background: 'linear-gradient(135deg, #fff7ed 0%, #fed7aa 44%, #fdba74 74%, #ffedd5 100%)' }
  },
  {
    id: 'steel_blue',
    cat: 'metal',
    label: 'Thép Xanh Lạnh',
    style: { background: 'linear-gradient(135deg, #f0f9ff 0%, #cbd5e1 44%, #e0f2fe 74%, #94a3b8 100%)' }
  },
  {
    id: 'diamond_plate',
    cat: 'metal',
    label: 'Thép Nhám Gân',
    style: { background: 'linear-gradient(135deg, #f1f5f9 0%, #dbe4ee 55%, #cbd5e1 100%)' },
    svgType: 'diamond_plate',
    defaultColor: '#475569'
  },
  {
    id: 'rivet_plate',
    cat: 'metal',
    label: 'Mác Nhôm Đinh Tán',
    style: { background: 'linear-gradient(160deg, #f8fafc 0%, #e2e8f0 50%, #f1f5f9 100%)' },
    svgType: 'rivet_plate',
    defaultColor: '#334155'
  },

  // ── 3. HYDRAULIC & FLUID WAVES (12) ──
  {
    id: 'wave_blue',
    cat: 'fluid',
    label: 'Sóng Thủy Lực',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #eff6ff 100%)' },
    svgType: 'wave_blue',
    defaultColor: '#2563eb'
  },
  {
    id: 'wave_emerald',
    cat: 'fluid',
    label: 'Sóng Lục Bảo',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #ecfdf5 100%)' },
    svgType: 'wave_emerald',
    defaultColor: '#059669'
  },
  {
    id: 'wave_red',
    cat: 'fluid',
    label: 'Sóng Đỏ PCCC',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #fef2f2 100%)' },
    svgType: 'wave_red',
    defaultColor: '#dc2626'
  },
  {
    id: 'wave_dual_ocean',
    cat: 'fluid',
    label: 'Sóng Đôi Đại Dương',
    style: { background: 'linear-gradient(180deg, #f0f9ff 0%, #ffffff 50%, #e0f2fe 100%)' },
    svgType: 'wave_dual',
    defaultColor: '#0284c7'
  },
  {
    id: 'vortex_hydro',
    cat: 'fluid',
    label: 'Xoáy Nước Turbine',
    style: { background: 'radial-gradient(circle at 75% 50%, #f0f9ff 0%, #ffffff 70%)' },
    svgType: 'vortex_hydro',
    defaultColor: '#0284c7'
  },
  {
    id: 'ribbon_navy',
    cat: 'fluid',
    label: 'Dải Lụa Navy',
    style: { background: '#ffffff' },
    svgType: 'ribbon_navy',
    defaultColor: '#1e40af'
  },
  {
    id: 'silk_curve_teal',
    cat: 'fluid',
    label: 'Lụa Mềm Xanh Ngọc',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #f0fdfa 100%)' },
    svgType: 'silk_curve',
    defaultColor: '#0d9488'
  },
  {
    id: 'hydro_bubbles',
    cat: 'fluid',
    label: 'Bọt Nước Tinh Khiết',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #e0f2fe 100%)' },
    svgType: 'bubbles',
    defaultColor: '#0ea5e9'
  },
  {
    id: 'cyan_fresh',
    cat: 'fluid',
    label: 'Ánh Sáng Cyan',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #ecfeff 50%, #a5f3fc 100%)' }
  },
  {
    id: 'ice',
    cat: 'fluid',
    label: 'Xanh Băng Giá',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #eff6ff 55%, #bfdbfe 100%)' }
  },
  {
    id: 'emerald',
    cat: 'fluid',
    label: 'Ngọc Lục Bảo',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #ecfdf5 55%, #a7f3d0 100%)' }
  },
  {
    id: 'flow_stream',
    cat: 'fluid',
    label: 'Dòng Áp Lực Cao',
    style: { background: '#ffffff' },
    svgType: 'flow_stream',
    defaultColor: '#2563eb'
  },

  // ── 4. GEOMETRIC & MECHANICAL TECH (14) ──
  {
    id: 'poly_blue',
    cat: 'tech',
    label: 'Đa Giác Xanh',
    style: { background: '#ffffff' },
    svgType: 'poly_blue',
    defaultColor: '#1d4ed8'
  },
  {
    id: 'poly_red',
    cat: 'tech',
    label: 'Đa Giác PCCC',
    style: { background: '#ffffff' },
    svgType: 'poly_red',
    defaultColor: '#b91c1c'
  },
  {
    id: 'poly_emerald',
    cat: 'tech',
    label: 'Đa Giác Xanh Lá',
    style: { background: '#ffffff' },
    svgType: 'poly_blue',
    defaultColor: '#059669'
  },
  {
    id: 'hex_tech',
    cat: 'tech',
    label: 'Tổ Ong Công Nghệ',
    style: { background: '#f8fafc' },
    svgType: 'hex_tech',
    defaultColor: '#3b82f6'
  },
  {
    id: 'mesh_3d',
    cat: 'tech',
    label: 'Mạch Lưới 3D',
    style: { background: 'linear-gradient(135deg, #f8fafc 0%, #eff6ff 100%)' },
    svgType: 'mesh_3d',
    defaultColor: '#3b82f6'
  },
  {
    id: 'turbine_rings',
    cat: 'tech',
    label: 'Vòng Đồng Tâm',
    style: { background: 'radial-gradient(circle at 72% 55%, #ffffff 0%, #f1f5f9 100%)' },
    svgType: 'turbine_rings',
    defaultColor: '#2563eb'
  },
  {
    id: 'qh_curve',
    cat: 'tech',
    label: 'Đồ Thị Cột Áp Q-H',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)' },
    svgType: 'qh_curve',
    defaultColor: '#0284c7'
  },
  {
    id: 'cad_light',
    cat: 'tech',
    label: 'Bản Vẽ CAD Sáng',
    style: { background: '#f8fbff' },
    svgType: 'cad_light',
    defaultColor: '#2563eb'
  },
  {
    id: 'gear_mech',
    cat: 'tech',
    label: 'Bánh Răng Cơ Khí',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #f1f5f9 100%)' },
    svgType: 'gear_mech',
    defaultColor: '#475569'
  },
  {
    id: 'circuit_board',
    cat: 'tech',
    label: 'Vi Mạch Điện Tử',
    style: { background: '#ffffff' },
    svgType: 'circuit_board',
    defaultColor: '#0284c7'
  },
  {
    id: 'sunburst_tech',
    cat: 'tech',
    label: 'Tia Sáng Studio',
    style: { background: 'radial-gradient(circle at 74% 54%, #ffffff 0%, #e0f2fe 100%)' },
    svgType: 'sunburst',
    defaultColor: '#ffffff'
  },
  {
    id: 'diag_hatch',
    cat: 'tech',
    label: 'Gạch Chéo Tech',
    style: { background: '#ffffff' },
    svgType: 'diag_hatch',
    defaultColor: '#2563eb'
  },
  {
    id: 'speed_slashes',
    cat: 'tech',
    label: 'Vạch Tốc Độ Sport',
    style: { background: '#ffffff' },
    svgType: 'speed_slashes',
    defaultColor: '#1d4ed8'
  },
  {
    id: 'stripe',
    cat: 'tech',
    label: 'Sọc Bạc Mờ',
    style: { background: '#ffffff' },
    svgType: 'stripe_h',
    defaultColor: '#334155'
  },

  // ── 5. FRAMES & PRO CORNERS (14) ──
  {
    id: 'corner_blue',
    cat: 'frame',
    label: 'Góc Chéo Xanh',
    style: { background: '#ffffff' },
    svgType: 'corner_blue',
    defaultColor: '#2563eb'
  },
  {
    id: 'corner_red',
    cat: 'frame',
    label: 'Góc Chéo Đỏ',
    style: { background: '#ffffff' },
    svgType: 'corner_red',
    defaultColor: '#dc2626'
  },
  {
    id: 'corner_emerald',
    cat: 'frame',
    label: 'Góc Chéo Selanni',
    style: { background: '#ffffff' },
    svgType: 'corner_blue',
    defaultColor: '#16a34a'
  },
  {
    id: 'corner_gold',
    cat: 'frame',
    label: 'Góc Chéo Vàng Gold',
    style: { background: '#fffdf7' },
    svgType: 'corner_blue',
    defaultColor: '#ca8a04'
  },
  {
    id: 'frame_navy',
    cat: 'frame',
    label: 'Khung Kép Navy',
    style: { background: '#ffffff' },
    svgType: 'frame_navy',
    defaultColor: '#1e3a8a'
  },
  {
    id: 'frame_gold',
    cat: 'frame',
    label: 'Khung Vàng Gold',
    style: { background: 'linear-gradient(180deg, #fffdf8 0%, #fefce8 100%)' },
    svgType: 'frame_gold',
    defaultColor: '#b45309'
  },
  {
    id: 'frame_chamfer',
    cat: 'frame',
    label: 'Khung Vát 4 Góc',
    style: { background: '#ffffff' },
    svgType: 'frame_chamfer',
    defaultColor: '#1e40af'
  },
  {
    id: 'frame_cert',
    cat: 'frame',
    label: 'Khung Chứng Nhận',
    style: { background: 'linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)' },
    svgType: 'frame_cert',
    defaultColor: '#1e3a8a'
  },
  {
    id: 'frame_eu_plate',
    cat: 'frame',
    label: 'Mác Máy Châu Âu',
    style: { background: '#ffffff' },
    svgType: 'frame_eu_plate',
    defaultColor: '#0f172a'
  },
  {
    id: 'frame_left_bar',
    cat: 'frame',
    label: 'Thanh Sườn Trái',
    style: { background: '#ffffff' },
    svgType: 'frame_left_bar',
    defaultColor: '#1d4ed8'
  },
  {
    id: 'frame_top_bottom',
    cat: 'frame',
    label: 'Viền Đầu & Chân',
    style: { background: '#ffffff' },
    svgType: 'frame_top_bottom',
    defaultColor: '#1e40af'
  },
  {
    id: 'frame_italy',
    cat: 'frame',
    label: 'Dải Cờ Ý (Italy)',
    style: { background: '#ffffff' },
    svgType: 'frame_italy'
  },
  {
    id: 'frame_bracket',
    cat: 'frame',
    label: 'Ngoặc Vuông 4 Góc',
    style: { background: '#f8fafc' },
    svgType: 'frame_bracket',
    defaultColor: '#2563eb'
  },
  {
    id: 'frame_export_seal',
    cat: 'frame',
    label: 'Khung Xuất Khẩu',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #f0f9ff 100%)' },
    svgType: 'frame_export',
    defaultColor: '#0369a1'
  },

  // ── 6. MODERN GRADIENTS (12) ──
  {
    id: 'grad_sky_breeze',
    cat: 'gradient',
    label: 'Bình Minh Xanh',
    style: { background: 'linear-gradient(135deg, #e0f2fe 0%, #ffffff 50%, #dbeafe 100%)' }
  },
  {
    id: 'grad_royal_soft',
    cat: 'gradient',
    label: 'Xanh Hoàng Gia Mờ',
    style: { background: 'linear-gradient(125deg, #eff6ff 0%, #dbeafe 45%, #bfdbfe 100%)' }
  },
  {
    id: 'grad_mint_fresh',
    cat: 'gradient',
    label: 'Bạc Hà Thanh Mát',
    style: { background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 52%, #ccfbf1 100%)' }
  },
  {
    id: 'grad_amber_sun',
    cat: 'gradient',
    label: 'Cam Ánh Nắng',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #fff7ed 55%, #fed7aa 100%)' }
  },
  {
    id: 'grad_sunset_peach',
    cat: 'gradient',
    label: 'Hoàng Hôn Cam Đào',
    style: { background: 'linear-gradient(135deg, #fff1f2 0%, #fff7ed 50%, #ffedd5 100%)' }
  },
  {
    id: 'grad_indigo_mist',
    cat: 'gradient',
    label: 'Sương Tím Indigo',
    style: { background: 'linear-gradient(135deg, #eef2ff 0%, #ffffff 50%, #e0e7ff 100%)' }
  },
  {
    id: 'grad_aurora',
    cat: 'gradient',
    label: 'Cực Quang Aurora',
    style: { background: 'linear-gradient(130deg, #ecfeff 0%, #eef2ff 50%, #f0fdf4 100%)' }
  },
  {
    id: 'grad_lemon_soft',
    cat: 'gradient',
    label: 'Vàng Chanh Nhạt',
    style: { background: 'linear-gradient(135deg, #fefce8 0%, #ffffff 55%, #fef08a 100%)' }
  },
  {
    id: 'grad_slate_mist',
    cat: 'gradient',
    label: 'Khói Xám Hiện Đại',
    style: { background: 'linear-gradient(145deg, #f8fafc 0%, #e2e8f0 60%, #cbd5e1 100%)' }
  },
  {
    id: 'grad_teal_aqua',
    cat: 'gradient',
    label: 'Ngọc Biển Aqua',
    style: { background: 'linear-gradient(135deg, #f0fdfa 0%, #ccfbf1 55%, #99f6e4 100%)' }
  },
  {
    id: 'grad_rose_quartz',
    cat: 'gradient',
    label: 'Thạch Anh Hồng',
    style: { background: 'linear-gradient(135deg, #fff1f2 0%, #ffffff 50%, #ffe4e6 100%)' }
  },
  {
    id: 'grad_mesh_pro',
    cat: 'gradient',
    label: 'Mesh Đa Sắc Nhẹ',
    style: {
      background:
        'radial-gradient(at 15% 15%, #dbeafe 0px, transparent 55%), radial-gradient(at 85% 20%, #dcfce7 0px, transparent 55%), radial-gradient(at 75% 85%, #fef3c7 0px, transparent 55%), #ffffff'
    }
  },

  // ── 7. PCCC & INDUSTRIAL SAFETY (6) ──
  {
    id: 'pccc_frame_std',
    cat: 'pccc',
    label: 'Khung PCCC Chuẩn',
    style: { background: 'linear-gradient(180deg, #ffffff 0%, #fff5f5 100%)' },
    svgType: 'pccc_frame',
    defaultColor: '#dc2626'
  },
  {
    id: 'pccc_hazard_stripe',
    cat: 'pccc',
    label: 'Viền Cảnh Báo Vàng-Đen',
    style: { background: '#ffffff' },
    svgType: 'hazard_border',
    defaultColor: '#eab308'
  },
  {
    id: 'pccc_red_gold',
    cat: 'pccc',
    label: 'Đỏ Vàng Chữa Cháy',
    style: { background: 'linear-gradient(135deg, #fffbeb 0%, #ffffff 50%, #fef2f2 100%)' },
    svgType: 'pccc_red_gold',
    defaultColor: '#b91c1c'
  },
  {
    id: 'pccc_diagonal_shield',
    cat: 'pccc',
    label: 'Góc Thép Đỏ PCCC',
    style: { background: '#ffffff' },
    svgType: 'pccc_shield',
    defaultColor: '#b91c1c'
  },
  {
    id: 'pccc_badge_grid',
    cat: 'pccc',
    label: 'Lưới Kiểm Định Đỏ',
    style: { background: '#fffafa' },
    svgType: 'grid',
    defaultColor: '#dc2626'
  },
  {
    id: 'pccc_pressure_wave',
    cat: 'pccc',
    label: 'Sóng Bù Áp PCCC',
    style: { background: 'linear-gradient(135deg, #ffffff 0%, #fee2e2 100%)' },
    svgType: 'flow_stream',
    defaultColor: '#dc2626'
  },

  // ── 8. LUXURY DARK VIP (10) ──
  {
    id: 'dark_pro',
    cat: 'dark',
    label: 'Đen Than Pro',
    isDark: true,
    style: { background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)', color: '#f8fafc' }
  },
  {
    id: 'carbon',
    cat: 'dark',
    label: 'Carbon Sợi Dệt',
    isDark: true,
    style: { background: '#111827', color: '#f8fafc' },
    svgType: 'carbon',
    defaultColor: '#1f2937'
  },
  {
    id: 'blueprint_dark',
    cat: 'dark',
    label: 'Bản Vẽ Blueprint',
    isDark: true,
    style: { background: 'linear-gradient(135deg, #0a244d 0%, #0f3670 100%)', color: '#f8fafc' },
    svgType: 'blueprint',
    defaultColor: '#60a5fa'
  },
  {
    id: 'gold_dark',
    cat: 'dark',
    label: 'Đen Vàng VIP',
    isDark: true,
    style: {
      background: 'linear-gradient(135deg, #09090b 0%, #18181b 70%, #422006 100%)',
      boxShadow: 'inset 0 0 0 2.5px #eab308',
      color: '#fef08a'
    },
    svgType: 'gold_corner',
    defaultColor: '#eab308'
  },
  {
    id: 'dark_neon_blue',
    cat: 'dark',
    label: 'Đen Xanh Neon',
    isDark: true,
    style: { background: 'radial-gradient(circle at 75% 52%, #172554 0%, #090d16 76%)', color: '#f8fafc' },
    svgType: 'dark_neon_blue',
    defaultColor: '#38bdf8'
  },
  {
    id: 'dark_pccc',
    cat: 'dark',
    label: 'Đen Đỏ PCCC',
    isDark: true,
    style: { background: 'linear-gradient(135deg, #111827 0%, #1f2937 100%)', color: '#f8fafc' },
    svgType: 'dark_pccc',
    defaultColor: '#dc2626'
  },
  {
    id: 'dark_emerald_vip',
    cat: 'dark',
    label: 'Đen Ngọc Lục Bảo',
    isDark: true,
    style: { background: 'linear-gradient(135deg, #022c22 0%, #064e3b 65%, #0f172a 100%)', color: '#ecfdf5' },
    svgType: 'gold_corner',
    defaultColor: '#10b981'
  },
  {
    id: 'dark_titanium',
    cat: 'dark',
    label: 'Titan Đêm Xước',
    isDark: true,
    style: { background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #334155 100%)', color: '#f8fafc' },
    svgType: 'stripe_h',
    defaultColor: '#94a3b8'
  },
  {
    id: 'dark_hex_cyber',
    cat: 'dark',
    label: 'Tổ Ong Đêm Cyber',
    isDark: true,
    style: { background: 'linear-gradient(135deg, #090d16 0%, #111827 100%)', color: '#f8fafc' },
    svgType: 'hex_tech',
    defaultColor: '#38bdf8'
  },
  {
    id: 'dark_platinum_frame',
    cat: 'dark',
    label: 'Đen Viền Bạch Kim',
    isDark: true,
    style: { background: 'linear-gradient(145deg, #09090b 0%, #1e293b 100%)', color: '#f8fafc' },
    svgType: 'frame_chamfer',
    defaultColor: '#e2e8f0'
  }
]

export function resolveCardBgConfig(lbl) {
  const mode = lbl.cardBgMode || 'white'
  if (mode === 'solid') {
    const col = lbl.cardBgColor || '#ffffff'
    // Detect dark solid color so text auto-contrasts
    let isDark = false
    if (/^#[0-9a-f]{6}$/i.test(col)) {
      const r = parseInt(col.slice(1, 3), 16)
      const g = parseInt(col.slice(3, 5), 16)
      const b = parseInt(col.slice(5, 7), 16)
      isDark = (r * 299 + g * 587 + b * 114) / 1000 < 120
    }
    return { style: { background: col }, svgType: null, isDark, defaultColor: '#2563eb' }
  }
  if (mode === 'image' && lbl.cardBgImage) {
    return { style: { background: lbl.cardBgColor || '#ffffff' }, svgType: null, isDark: false, defaultColor: '#2563eb' }
  }
  const preset = CARD_BG_PRESETS.find((p) => p.id === mode)
  if (!preset) return { style: { background: '#ffffff' }, svgType: null, isDark: false, defaultColor: '#2563eb' }
  return {
    style: preset.style,
    svgType: preset.svgType || null,
    isDark: Boolean(preset.isDark),
    defaultColor: preset.defaultColor || '#2563eb'
  }
}

export function CardBgSvg({
  type,
  seed = 'bg',
  tintColor = '',
  opacityScale = 1,
  rotate = 0,
  flipX = false,
  flipY = false
}) {
  if (!type) return null
  const pid = `pat_${type}_${String(seed).replace(/[^a-zA-Z0-9_-]/g, '')}`
  const c = tintColor || null

  const transforms = []
  if (rotate) transforms.push(`rotate(${rotate}deg)`)
  if (flipX) transforms.push('scaleX(-1)')
  if (flipY) transforms.push('scaleY(-1)')
  const wrapStyle = {
    position: 'absolute',
    inset: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
    opacity: Math.max(0.05, Math.min(2, opacityScale)),
    transform: transforms.length > 0 ? transforms.join(' ') : undefined,
    transformOrigin: 'center center'
  }

  let svgEl = null

  switch (type) {
    case 'dots':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="12" height="12" patternUnits="userSpaceOnUse">
              <circle cx="3" cy="3" r="1.15" fill={c || '#1e3a8a'} fillOpacity="0.16" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'grid':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="18" height="18" patternUnits="userSpaceOnUse">
              <path d="M 18 0 L 0 0 0 18" fill="none" stroke={c || '#2563eb'} strokeOpacity="0.13" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'fine_graph':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="10" height="10" patternUnits="userSpaceOnUse">
              <path d="M 10 0 L 0 0 0 10" fill="none" stroke={c || '#64748b'} strokeOpacity="0.12" strokeWidth="0.7" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'iso_grid':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="28" height="16" patternUnits="userSpaceOnUse">
              <path d="M0 8 L14 0 L28 8 L14 16 Z" fill="none" stroke={c || '#3b82f6'} strokeOpacity="0.11" strokeWidth="0.9" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'cross_plus':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M10 6 V14 M6 10 H14" stroke={c || '#2563eb'} strokeOpacity="0.15" strokeWidth="1.1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'silk_diag':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="8" height="8" patternTransform="rotate(35)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="8" stroke={c || '#94a3b8'} strokeOpacity="0.12" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'stripe_h':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="10" height="4" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="10" y2="0" stroke={c || '#0f172a'} strokeOpacity="0.07" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'stripe_v':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="4" height="10" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="10" stroke={c || '#0f172a'} strokeOpacity="0.07" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'diamond_plate':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="22" height="22" patternUnits="userSpaceOnUse">
              <ellipse cx="6" cy="6" rx="4.5" ry="1.6" transform="rotate(45 6 6)" fill={c || '#475569'} fillOpacity="0.14" />
              <ellipse cx="17" cy="17" rx="4.5" ry="1.6" transform="rotate(-45 17 17)" fill={c || '#475569'} fillOpacity="0.14" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'rivet_plate':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="10" y="10" width="780" height="480" rx="14" fill="none" stroke={c || '#334155'} strokeOpacity="0.45" strokeWidth="2.5" />
          <circle cx="28" cy="28" r="7" fill={c || '#64748b'} fillOpacity="0.45" />
          <circle cx="772" cy="28" r="7" fill={c || '#64748b'} fillOpacity="0.45" />
          <circle cx="28" cy="472" r="7" fill={c || '#64748b'} fillOpacity="0.45" />
          <circle cx="772" cy="472" r="7" fill={c || '#64748b'} fillOpacity="0.45" />
        </svg>
      )
      break

    case 'diag_hatch':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="14" height="14" patternTransform="rotate(-45)" patternUnits="userSpaceOnUse">
              <line x1="0" y1="0" x2="0" y2="14" stroke={c || '#2563eb'} strokeOpacity="0.09" strokeWidth="2.2" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'hex_tech':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="28" height="49" patternUnits="userSpaceOnUse">
              <path
                d="M13.99 9.25l13 7.5v15l-13 7.5L1 31.75v-15l12.99-7.5zM3 17.9v12.7l10.99 6.34 11-6.35V17.9l-11-6.34L3 17.9z"
                fill="none"
                stroke={c || '#3b82f6'}
                strokeOpacity="0.14"
                strokeWidth="1.2"
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'carbon':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="12" height="12" patternUnits="userSpaceOnUse">
              <rect width="6" height="6" fill={c || '#1f2937'} />
              <rect x="6" y="6" width="6" height="6" fill={c || '#1f2937'} />
              <rect x="6" y="0" width="6" height="6" fill="#0f172a" />
              <rect x="0" y="6" width="6" height="6" fill="#0f172a" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'blueprint':
      svgEl = (
        <svg xmlns="http://www.w3.org/2000/svg">
          <defs>
            <pattern id={pid} width="18" height="18" patternUnits="userSpaceOnUse">
              <path d="M 18 0 L 0 0 0 18" fill="none" stroke={c || '#93c5fd'} strokeOpacity="0.2" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
          <rect x="6" y="6" width="98%" height="96%" fill="none" stroke={c || '#60a5fa'} strokeOpacity="0.32" strokeWidth="1.5" />
        </svg>
      )
      break

    case 'wave_blue':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <path d="M0,0 L800,0 L800,72 C530,120 280,15 0,76 Z" fill={c || '#3b82f6'} fillOpacity="0.14" />
          <path d="M0,382 C210,320 430,455 800,350 L800,500 L0,500 Z" fill={c || '#2563eb'} fillOpacity="0.15" />
          <path d="M0,425 C260,375 520,475 800,398 L800,500 L0,500 Z" fill={c || '#1d4ed8'} fillOpacity="0.24" />
        </svg>
      )
      break

    case 'wave_emerald':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <path d="M0,0 L800,0 L800,66 C510,115 260,20 0,72 Z" fill={c || '#10b981'} fillOpacity="0.14" />
          <path d="M0,390 C230,335 450,455 800,360 L800,500 L0,500 Z" fill={c || '#059669'} fillOpacity="0.15" />
          <path d="M0,435 C270,388 520,475 800,405 L800,500 L0,500 Z" fill={c || '#047857'} fillOpacity="0.24" />
        </svg>
      )
      break

    case 'wave_red':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <path d="M0,0 L800,0 L800,64 C520,108 260,18 0,70 Z" fill={c || '#ef4444'} fillOpacity="0.13" />
          <path d="M0,392 C230,335 460,455 800,365 L800,500 L0,500 Z" fill={c || '#dc2626'} fillOpacity="0.15" />
          <path d="M0,435 C265,388 520,475 800,405 L800,500 L0,500 Z" fill={c || '#b91c1c'} fillOpacity="0.22" />
        </svg>
      )
      break

    case 'wave_dual':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <path d="M0,0 L800,0 L800,95 C620,35 390,130 0,55 Z" fill={c || '#0284c7'} fillOpacity="0.16" />
          <path d="M0,0 L800,0 L800,48 C560,90 290,10 0,38 Z" fill={c || '#0369a1'} fillOpacity="0.22" />
          <path d="M0,430 C280,360 540,490 800,400 L800,500 L0,500 Z" fill={c || '#0284c7'} fillOpacity="0.2" />
        </svg>
      )
      break

    case 'vortex_hydro':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
          {[60, 105, 155, 210, 270].map((r, i) => (
            <circle
              key={r}
              cx="610"
              cy="265"
              r={r}
              fill="none"
              stroke={c || '#0284c7'}
              strokeOpacity={0.18 - i * 0.025}
              strokeWidth={i % 2 === 0 ? '2' : '1.2'}
              strokeDasharray={i % 2 === 1 ? '12 8' : undefined}
            />
          ))}
        </svg>
      )
      break

    case 'silk_curve':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <path d="M620,0 C720,160 540,330 800,500 L800,0 Z" fill={c || '#0d9488'} fillOpacity="0.12" />
          <path d="M700,0 C760,180 650,350 800,500 L800,0 Z" fill={c || '#0f766e'} fillOpacity="0.16" />
          <path d="M0,410 C180,440 280,485 420,500 L0,500 Z" fill={c || '#14b8a6'} fillOpacity="0.15" />
        </svg>
      )
      break

    case 'bubbles':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
          <circle cx="710" cy="85" r="55" fill={c || '#0ea5e9'} fillOpacity="0.1" />
          <circle cx="650" cy="145" r="24" fill={c || '#0284c7'} fillOpacity="0.12" />
          <circle cx="735" cy="410" r="75" fill={c || '#0ea5e9'} fillOpacity="0.1" />
          <circle cx="80" cy="435" r="48" fill={c || '#38bdf8'} fillOpacity="0.12" />
          <circle cx="145" cy="395" r="18" fill={c || '#0284c7'} fillOpacity="0.12" />
        </svg>
      )
      break

    case 'flow_stream':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <path d="M-20,390 Q260,320 520,410 T820,350" fill="none" stroke={c || '#2563eb'} strokeOpacity="0.22" strokeWidth="5" />
          <path d="M-20,420 Q260,350 520,440 T820,380" fill="none" stroke={c || '#2563eb'} strokeOpacity="0.15" strokeWidth="3" />
          <path d="M-20,448 Q260,378 520,468 T820,408" fill="none" stroke={c || '#2563eb'} strokeOpacity="0.1" strokeWidth="2" />
        </svg>
      )
      break

    case 'ribbon_navy':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon points="0,0 240,0 130,110 0,110" fill={c || '#1e3a8a'} fillOpacity="0.16" />
          <polygon points="0,0 165,0 85,80 0,80" fill={c || '#1e40af'} fillOpacity="0.88" />
          <polygon points="800,500 540,500 660,385 800,385" fill={c || '#3b82f6'} fillOpacity="0.2" />
          <polygon points="800,500 620,500 715,410 800,410" fill={c || '#1e3a8a'} fillOpacity="0.9" />
        </svg>
      )
      break

    case 'poly_blue':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon points="0,0 185,0 0,155" fill={c || '#1d4ed8'} fillOpacity="0.88" />
          <polygon points="0,155 185,0 265,0 0,210" fill={c || '#60a5fa'} fillOpacity="0.32" />
          <polygon points="800,500 610,500 800,340" fill={c || '#1e40af'} fillOpacity="0.88" />
          <polygon points="800,340 610,500 520,500 800,275" fill={c || '#93c5fd'} fillOpacity="0.34" />
        </svg>
      )
      break

    case 'poly_red':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon points="0,0 185,0 0,155" fill={c || '#b91c1c'} fillOpacity="0.9" />
          <polygon points="0,155 185,0 265,0 0,210" fill={c || '#fb923c'} fillOpacity="0.38" />
          <polygon points="800,500 610,500 800,340" fill={c || '#991b1b'} fillOpacity="0.9" />
          <polygon points="800,340 610,500 520,500 800,275" fill={c || '#fca5a5'} fillOpacity="0.42" />
        </svg>
      )
      break

    case 'mesh_3d':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon points="0,0 320,0 180,170 0,120" fill={c || '#dbeafe'} fillOpacity="0.38" />
          <polygon points="800,0 520,0 640,160 800,210" fill={c || '#bfdbfe'} fillOpacity="0.34" />
          <polygon points="480,500 800,320 800,500" fill={c || '#93c5fd'} fillOpacity="0.28" />
          <line x1="180" y1="170" x2="640" y2="160" stroke={c || '#3b82f6'} strokeOpacity="0.15" strokeWidth="1.5" />
          <line x1="640" y1="160" x2="480" y2="500" stroke={c || '#3b82f6'} strokeOpacity="0.15" strokeWidth="1.5" />
        </svg>
      )
      break

    case 'turbine_rings':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
          <circle cx="600" cy="280" r="95" fill="none" stroke={c || '#3b82f6'} strokeOpacity="0.14" strokeWidth="1.5" />
          <circle cx="600" cy="280" r="145" fill="none" stroke={c || '#3b82f6'} strokeOpacity="0.12" strokeWidth="1.5" strokeDasharray="8 6" />
          <circle cx="600" cy="280" r="200" fill="none" stroke={c || '#1e40af'} strokeOpacity="0.1" strokeWidth="2" />
          <circle cx="600" cy="280" r="255" fill="none" stroke={c || '#60a5fa'} strokeOpacity="0.08" strokeWidth="1.2" />
        </svg>
      )
      break

    case 'qh_curve':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <defs>
            <pattern id={pid} width="32" height="32" patternUnits="userSpaceOnUse">
              <path d="M 32 0 L 0 0 0 32" fill="none" stroke={c || '#0284c7'} strokeOpacity="0.08" strokeWidth="1" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill={`url(#${pid})`} />
          <path d="M 440,120 Q 620,140 760,390" fill="none" stroke={c || '#0284c7'} strokeOpacity="0.2" strokeWidth="3" />
          <path d="M 440,175 Q 600,195 745,425" fill="none" stroke={c || '#0284c7'} strokeOpacity="0.15" strokeWidth="2.2" strokeDasharray="7 5" />
          <path d="M 440,230 Q 580,250 725,455" fill="none" stroke={c || '#0284c7'} strokeOpacity="0.12" strokeWidth="1.8" />
        </svg>
      )
      break

    case 'cad_light':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="10" y="10" width="780" height="480" fill="none" stroke={c || '#2563eb'} strokeOpacity="0.3" strokeWidth="1.6" />
          <rect x="16" y="16" width="768" height="468" fill="none" stroke={c || '#2563eb'} strokeOpacity="0.15" strokeWidth="0.9" />
          <line x1="400" y1="6" x2="400" y2="18" stroke={c || '#2563eb'} strokeOpacity="0.35" strokeWidth="1.5" />
          <line x1="400" y1="482" x2="400" y2="494" stroke={c || '#2563eb'} strokeOpacity="0.35" strokeWidth="1.5" />
          <line x1="6" y1="250" x2="18" y2="250" stroke={c || '#2563eb'} strokeOpacity="0.35" strokeWidth="1.5" />
          <line x1="782" y1="250" x2="794" y2="250" stroke={c || '#2563eb'} strokeOpacity="0.35" strokeWidth="1.5" />
        </svg>
      )
      break

    case 'gear_mech':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice">
          <circle cx="715" cy="95" r="82" fill="none" stroke={c || '#475569'} strokeOpacity="0.12" strokeWidth="14" strokeDasharray="16 11" />
          <circle cx="715" cy="95" r="56" fill="none" stroke={c || '#475569'} strokeOpacity="0.14" strokeWidth="3" />
          <circle cx="85" cy="430" r="65" fill="none" stroke={c || '#475569'} strokeOpacity="0.11" strokeWidth="11" strokeDasharray="13 9" />
        </svg>
      )
      break

    case 'circuit_board':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <g stroke={c || '#0284c7'} strokeOpacity="0.16" strokeWidth="2" fill="none">
            <polyline points="0,45 95,45 130,80 220,80" />
            <polyline points="800,65 680,65 640,105 560,105" />
            <polyline points="0,445 120,445 155,410 260,410" />
            <polyline points="800,435 665,435 625,395 535,395" />
          </g>
          <g fill={c || '#0284c7'} fillOpacity="0.22">
            <circle cx="220" cy="80" r="4.5" />
            <circle cx="560" cy="105" r="4.5" />
            <circle cx="260" cy="410" r="4.5" />
            <circle cx="535" cy="395" r="4.5" />
          </g>
        </svg>
      )
      break

    case 'speed_slashes':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon points="690,0 725,0 595,500 560,500" fill={c || '#1d4ed8'} fillOpacity="0.09" />
          <polygon points="740,0 762,0 632,500 610,500" fill={c || '#1d4ed8'} fillOpacity="0.14" />
          <polygon points="776,0 792,0 662,500 646,500" fill={c || '#1d4ed8'} fillOpacity="0.08" />
        </svg>
      )
      break

    case 'sunburst':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon points="600,275 0,0 120,0" fill={c || '#ffffff'} fillOpacity="0.45" />
          <polygon points="600,275 260,0 380,0" fill={c || '#ffffff'} fillOpacity="0.35" />
          <polygon points="600,275 520,0 640,0" fill={c || '#ffffff'} fillOpacity="0.4" />
          <polygon points="600,275 800,60 800,190" fill={c || '#ffffff'} fillOpacity="0.35" />
          <polygon points="600,275 800,360 800,480" fill={c || '#ffffff'} fillOpacity="0.38" />
          <polygon points="600,275 180,500 320,500" fill={c || '#ffffff'} fillOpacity="0.3" />
        </svg>
      )
      break

    case 'corner_blue':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon points="0,0 135,0 0,115" fill={c || '#2563eb'} />
          <polygon points="135,0 165,0 0,140 0,115" fill={c || '#60a5fa'} fillOpacity="0.55" />
          <polygon points="800,500 665,500 800,385" fill={c || '#1e40af'} />
          <polygon points="665,500 635,500 800,360 800,385" fill={c || '#60a5fa'} fillOpacity="0.55" />
        </svg>
      )
      break

    case 'corner_red':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon points="0,0 135,0 0,115" fill={c || '#dc2626'} />
          <polygon points="135,0 165,0 0,140 0,115" fill={c || '#f87171'} fillOpacity="0.65" />
          <polygon points="800,500 665,500 800,385" fill={c || '#991b1b'} />
          <polygon points="665,500 635,500 800,360 800,385" fill={c || '#f87171'} fillOpacity="0.65" />
        </svg>
      )
      break

    case 'frame_navy':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="8" y="8" width="784" height="484" rx="10" fill="none" stroke={c || '#1e3a8a'} strokeWidth="4" />
          <rect x="16" y="16" width="768" height="468" rx="6" fill="none" stroke={c || '#60a5fa'} strokeOpacity="0.7" strokeWidth="1.5" />
        </svg>
      )
      break

    case 'frame_gold':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="8" y="8" width="784" height="484" rx="10" fill="none" stroke={c || '#b45309'} strokeWidth="3.5" />
          <rect x="16" y="16" width="768" height="468" rx="6" fill="none" stroke={c || '#eab308'} strokeWidth="1.5" />
        </svg>
      )
      break

    case 'frame_chamfer':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon
            points="28,8 772,8 792,28 792,472 772,492 28,492 8,472 8,28"
            fill="none"
            stroke={c || '#1e40af'}
            strokeWidth="3.5"
          />
          <polygon
            points="34,15 766,15 785,34 785,466 766,485 34,485 15,466 15,34"
            fill="none"
            stroke={c || '#1e40af'}
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />
        </svg>
      )
      break

    case 'frame_cert':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="9" y="9" width="782" height="482" fill="none" stroke={c || '#1e3a8a'} strokeWidth="3" />
          <rect x="17" y="17" width="766" height="466" fill="none" stroke={c || '#1e3a8a'} strokeOpacity="0.45" strokeWidth="1.2" strokeDasharray="6 4" />
          <rect x="9" y="9" width="24" height="24" fill={c || '#1e3a8a'} fillOpacity="0.18" />
          <rect x="767" y="9" width="24" height="24" fill={c || '#1e3a8a'} fillOpacity="0.18" />
          <rect x="9" y="467" width="24" height="24" fill={c || '#1e3a8a'} fillOpacity="0.18" />
          <rect x="767" y="467" width="24" height="24" fill={c || '#1e3a8a'} fillOpacity="0.18" />
        </svg>
      )
      break

    case 'frame_eu_plate':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="6" y="6" width="788" height="488" rx="14" fill="none" stroke={c || '#0f172a'} strokeWidth="4" />
          <rect x="6" y="6" width="38" height="488" fill={c || '#1d4ed8'} fillOpacity="0.92" />
        </svg>
      )
      break

    case 'frame_left_bar':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="0" y="0" width="18" height="500" fill={c || '#1d4ed8'} />
          <rect x="22" y="0" width="5" height="500" fill={c || '#1d4ed8'} fillOpacity="0.35" />
        </svg>
      )
      break

    case 'frame_top_bottom':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="0" y="0" width="800" height="12" fill={c || '#1e40af'} />
          <rect x="0" y="488" width="800" height="12" fill={c || '#1e40af'} />
        </svg>
      )
      break

    case 'frame_italy':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="0" y="0" width="267" height="10" fill="#16a34a" />
          <rect x="267" y="0" width="266" height="10" fill="#e2e8f0" />
          <rect x="533" y="0" width="267" height="10" fill="#dc2626" />
          <rect x="0" y="490" width="267" height="10" fill="#16a34a" />
          <rect x="267" y="490" width="266" height="10" fill="#e2e8f0" />
          <rect x="533" y="490" width="267" height="10" fill="#dc2626" />
        </svg>
      )
      break

    case 'frame_bracket':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none" fill="none" stroke={c || '#2563eb'} strokeWidth="5">
          <polyline points="12,68 12,12 68,12" />
          <polyline points="732,12 788,12 788,68" />
          <polyline points="12,432 12,488 68,488" />
          <polyline points="732,488 788,488 788,432" />
        </svg>
      )
      break

    case 'frame_export':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="10" y="10" width="780" height="480" rx="8" fill="none" stroke={c || '#0369a1'} strokeWidth="2.5" />
          <polygon points="800,0 670,0 800,115" fill={c || '#0369a1'} fillOpacity="0.15" />
          <polygon points="0,500 130,500 0,385" fill={c || '#0369a1'} fillOpacity="0.15" />
        </svg>
      )
      break

    case 'pccc_frame':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="7" y="7" width="786" height="486" rx="8" fill="none" stroke={c || '#dc2626'} strokeWidth="5" />
          <rect x="16" y="16" width="768" height="468" rx="4" fill="none" stroke={c || '#dc2626'} strokeOpacity="0.45" strokeWidth="1.5" />
        </svg>
      )
      break

    case 'hazard_border':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <defs>
            <pattern id={pid} width="24" height="24" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
              <rect width="12" height="24" fill={c || '#eab308'} />
              <rect x="12" width="12" height="24" fill="#18181b" />
            </pattern>
          </defs>
          <rect x="0" y="0" width="800" height="14" fill={`url(#${pid})`} />
          <rect x="0" y="486" width="800" height="14" fill={`url(#${pid})`} />
        </svg>
      )
      break

    case 'pccc_red_gold':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon points="0,0 190,0 0,145" fill={c || '#b91c1c'} />
          <polygon points="190,0 225,0 0,172 0,145" fill="#eab308" />
          <polygon points="800,500 610,500 800,355" fill={c || '#b91c1c'} />
          <polygon points="610,500 575,500 800,328 800,355" fill="#eab308" />
        </svg>
      )
      break

    case 'pccc_shield':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <rect x="0" y="0" width="16" height="500" fill={c || '#b91c1c'} />
          <polygon points="800,0 640,0 800,130" fill={c || '#dc2626'} fillOpacity="0.88" />
          <polygon points="800,500 680,500 800,400" fill={c || '#b91c1c'} fillOpacity="0.22" />
        </svg>
      )
      break

    case 'gold_corner':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon points="0,0 110,0 0,90" fill={c || '#eab308'} fillOpacity="0.26" />
          <polygon points="800,500 690,500 800,410" fill={c || '#eab308'} fillOpacity="0.26" />
        </svg>
      )
      break

    case 'dark_neon_blue':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <circle cx="600" cy="270" r="150" fill="none" stroke={c || '#38bdf8'} strokeOpacity="0.24" strokeWidth="1.8" />
          <circle cx="600" cy="270" r="210" fill="none" stroke={c || '#3b82f6'} strokeOpacity="0.16" strokeWidth="1.2" strokeDasharray="10 6" />
          <polygon points="0,0 160,0 0,120" fill={c || '#2563eb'} fillOpacity="0.32" />
        </svg>
      )
      break

    case 'dark_pccc':
      svgEl = (
        <svg viewBox="0 0 800 500" preserveAspectRatio="none">
          <polygon points="0,0 200,0 70,130 0,130" fill={c || '#dc2626'} fillOpacity="0.88" />
          <polygon points="800,500 620,500 720,400 800,400" fill={c || '#ef4444'} fillOpacity="0.85" />
          <line x1="0" y1="145" x2="230" y2="0" stroke={c || '#f87171'} strokeOpacity="0.55" strokeWidth="3" />
        </svg>
      )
      break

    default:
      return null
  }

  return <div style={wrapStyle}>{svgEl}</div>
}
