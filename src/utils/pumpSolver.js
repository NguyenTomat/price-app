/**
 * pumpSolver.js - Thuật toán Giải toán Máy Bơm & Bóc Tách Dự Án Kỹ Thuật (T&T Pump Solver)
 * 
 * Tính năng cốt lõi:
 * 1. Phân loại tuyệt đối: Bơm chìm, Bơm cạn, Máy thổi khí con sò, Máy khuấy chìm, Tủ điện, Đĩa phân phối khí
 * 2. Phân tích điểm làm việc: Lưu lượng Q (m3/h), Cột áp H (m), Công suất P (kW), Điện áp (220V/380V)
 * 3. Thuật toán đối chiếu kho hàng & catalogue T&T: Đạt độ phù hợp kỹ thuật ≥ 90%
 * 4. Đề xuất phương án tối ưu kỹ thuật + phương án kinh tế
 */

/**
 * 1. Nhận diện chủng loại lắp đặt: Bơm chìm vs Bơm cạn vs Máy thổi khí vs Tủ điện vs Phụ kiện
 */
export function detectPumpMountType(text) {
  const t = (text || '').toLowerCase()

  // 1. Đĩa phân phối khí (Air Diffuser) - Ưu tiên nhận diện trước để tránh dính từ khóa "sục khí"
  const hasDiffuserKw = /đĩa phân phối|dia phan phoi|đĩa tán khí|dia tan khi|đĩa sục khí|màng tán khí|rt\s*270|rt-270/i.test(t)
  if (hasDiffuserKw) {
    return {
      type: 'diffuser',
      label: 'Đĩa phân phối khí',
      subCategory: 'Đĩa tán khí xử lý nước thải',
      isDiffuser: true,
      isSubmersible: true
    }
  }

  // 2. Máy khuấy chìm (Submersible Mixer)
  const hasMixerKw = /khuấy chìm|khuay chim|máy khuấy|may khuay|submersible mixer|\bsm220/i.test(t)
  if (hasMixerKw) {
    return {
      type: 'mixer',
      label: 'Máy khuấy chìm',
      subCategory: 'Máy khuấy chìm xử lý nước thải',
      isMixer: true,
      isSubmersible: true
    }
  }

  // 3. Tủ điện điều khiển tự động / luân phiên
  const hasCabinetKw = /tủ điện|tu dien|tủ điều khiển|tu dieu khien|khởi động từ|\bsl\d+/i.test(t)
  if (hasCabinetKw) {
    return {
      type: 'cabinet',
      label: 'Tủ điện điều khiển',
      subCategory: 'Tủ điện điều khiển máy bơm tự động',
      isCabinet: true,
      isSubmersible: false
    }
  }

  // 4. Bình tích áp (Pressure Tank)
  const hasTankKw = /bình tích áp|binh tich ap|bình áp|binh ap|pressure tank/i.test(t)
  if (hasTankKw) {
    return {
      type: 'tank',
      label: 'Bình tích áp',
      subCategory: 'Bình tích áp & cảm biến áp suất',
      isTank: true,
      isSubmersible: false
    }
  }

  // 5. Máy thổi khí / Con sò / Sục khí / Roots Blower
  const hasBlowerKw = /thổi khí|thoi khi|con sò|con so\b|quạt sò|quat so|sò thổi|so thoi|sục khí|suc khi|sục oxy|suc oxy|đầu thổi|dau thoi|roots blower|ring blower|side channel|air blower|\bgb[-_\s]*\d|\brl[-_\s]*\d/i.test(t)
  if (hasBlowerKw) {
    const isSubBlower = /chìm|chim/i.test(t)
    return {
      type: isSubBlower ? 'submersible_blower' : 'blower',
      label: isSubBlower ? 'Máy sục khí chìm' : 'Thổi khí con sò',
      subCategory: 'Máy thổi khí & sục khí công nghiệp',
      isBlower: true,
      isSubmersible: isSubBlower
    }
  }

  // 6. BƠM CHÌM (Submersible)
  const hasSubmersibleKw = /chìm|chim|submersible|hố pít|ho pit|hố thu|ho thu|hố móng|ho mong|hút bùn|hut bun|cắt rác|cat rac|nước sàn tầng hầm|nuoc san tang ham|nước thải|nuoc thai|thoát sàn|thoat san|thả chìm|tha chim/i.test(t)
  const hasDeepWellKw = /giếng khoan|gieng khoan|hỏa tiễn|hoa tien|deep well|thả giếng|tha gieng/i.test(t)

  if (hasSubmersibleKw || hasDeepWellKw) {
    let subCategory = 'Bơm chìm nước thải / hố thu công nghiệp'
    if (hasDeepWellKw) subCategory = 'Bơm chìm giếng khoan hỏa tiễn'
    else if (/bùn|rác|cắt/i.test(t)) subCategory = 'Bơm chìm hút bùn & cánh cắt rác'
    else if (/hố pít|ho pit|thoát sàn/i.test(t)) subCategory = 'Bơm chìm thoát sàn tầng hầm / hố pít'

    return {
      type: 'submersible',
      label: 'Bơm chìm',
      subCategory,
      isSubmersible: true
    }
  }

  // 7. BƠM CẠN (Surface)
  const hasSurfaceKw = /bơm cạn|bom can|trục đứng|truc dung|cấp nước sinh hoạt|cap nuoc sinh hoat|bơm tăng áp|bom tang ap|bơm tưới|bom tuoi|bể chứa|be chua|bình áp|binh ap|nồi hơi|noi hoi|lò hơi|lo hoi|ro|ly tâm trục ngang|ly tam truc ngang|đầu jet|dau jet|inline|bơm tăng áp tự động/i.test(t)

  if (hasSurfaceKw) {
    let subCategory = 'Bơm cạn ly tâm'
    if (/trục đứng|truc dung|cấp nước sinh hoạt|sinh hoạt/i.test(t)) {
      subCategory = 'Bơm cạn ly tâm trục đứng (CDLF) áp cao'
    } else if (/tăng áp|tang ap|biến tần/i.test(t)) {
      subCategory = 'Bơm cạn cụm tăng áp biến tần'
    } else if (/tưới|tuoi|bể chứa/i.test(t)) {
      subCategory = 'Bơm cạn ly tâm trục ngang lưu lượng'
    }

    return {
      type: 'surface',
      label: 'Bơm cạn',
      subCategory,
      isSubmersible: false
    }
  }

  // Mặc định phân tích: Nếu không có từ khóa chìm/thổi khí -> Bơm cạn
  return {
    type: 'surface',
    label: 'Bơm cạn',
    subCategory: 'Bơm cạn công nghiệp',
    isSubmersible: false
  }
}

/**
 * 2. Bóc tách một dòng văn bản yêu cầu của khách hàng thành thông số
 */
export function parseRequirementRow(rowText, index = 1) {
  const raw = (rowText || '').trim()
  if (!raw) return null

  const mount = detectPumpMountType(raw)
  const lower = raw.toLowerCase()

  // 1. Lưu lượng Q (m3/h hoặc l/s hoặc m3/phút đối với thổi khí)
  let flow = null
  const minMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:m3\/min|m³\/min|m3\/phút|m3\/p)\b/i)
  if (minMatch) {
    flow = Number((parseFloat(minMatch[1].replace(',', '.')) * 60).toFixed(1))
  } else {
    const flowMatch = lower.match(/(?:q\s*[:=]\s*|lưu lượng\s*[:=]?\s*)(\d+(?:[.,]\d+)?)\s*(?:m3\/h|m³\/h|m3h|m3\/giờ|khối\/h)?/i)
      || lower.match(/(\d+(?:[.,]\d+)?)\s*(?:m3\/h|m³\/h|m3h|m3\/giờ|khối\/h)/i)
    if (flowMatch) {
      flow = parseFloat(flowMatch[1].replace(',', '.'))
    } else {
      const lsMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:l\/s|lít\/s|lit\/s)/i)
      if (lsMatch) {
        flow = Number((parseFloat(lsMatch[1].replace(',', '.')) * 3.6).toFixed(1))
      }
    }
  }

  // 2. Cột áp H (m) hoặc Áp lực khí (kPa / mbar)
  // Lưu ý regex chữ "m": Phải tránh khớp nhầm chữ cái "m" trong "máy", "móng", "màng", "mét"
  let head = null
  const headMatch = lower.match(/(?:h\s*[:=]\s*|cột áp\s*[:=]?\s*|đẩy cao\s*[:=]?\s*)(\d+(?:[.,]\d+)?)\s*(?:m(?![a-zà-ỹ0-9_])|mét|met)?/i)
    || lower.match(/(\d+(?:[.,]\d+)?)\s*(?:m(?![a-zà-ỹ0-9_])|mét|met)/i)
  if (headMatch) {
    head = parseFloat(headMatch[1].replace(',', '.'))
  } else {
    const kpaMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:kpa|k-pa)\b/i)
    if (kpaMatch) {
      head = Number((parseFloat(kpaMatch[1].replace(',', '.')) / 9.81).toFixed(1))
    } else {
      const mbarMatch = lower.match(/(\d+(?:[.,]\d+)?)\s*(?:mbar|m-bar)\b/i)
      if (mbarMatch) {
        head = Number((parseFloat(mbarMatch[1].replace(',', '.')) / 98.1).toFixed(1))
      }
    }
  }

  // 3. Công suất P nếu có (kW hoặc HP hoặc W)
  let power = null
  const powerMatch = lower.match(/(?:p\s*[:=]?\s*|công suất(?:\s*1\s*bơm|\s*1\s*máy)?\s*[:=]?\s*)(\d+(?:[.,]\d+)?)\s*(?:kw|hp|ngựa|ngua|w|oat)?\b/i)
    || lower.match(/(\d+(?:[.,]\d+)?)\s*(?:kw|hp)\b/i)
  if (powerMatch) {
    let pVal = parseFloat(powerMatch[1].replace(',', '.'))
    if (/hp|ngựa|ngua/i.test(powerMatch[0])) {
      pVal = Number((pVal * 0.7457).toFixed(1))
    } else if (/\bw\b/i.test(powerMatch[0]) && pVal >= 50) {
      pVal = Number((pVal / 1000).toFixed(2))
    }
    if (pVal >= 0.05 && pVal <= 160) {
      power = pVal
    }
  } else {
    // Nếu là tủ điện có model SL750, SL1500, SL380...
    const slMatch = lower.match(/sl(\d+)/i)
    if (slMatch) {
      const code = parseInt(slMatch[1], 10)
      if (code === 220) power = 2.2
      else if (code === 380) power = 4.0
      else if (code === 750) power = 7.5
      else if (code === 1500) power = 15.0
    }
  }

  // 4. Số lượng máy / hệ
  // Ưu tiên bắt SL: 1, Số lượng: 1 để không nhầm với chữ "2 máy luân phiên"
  let qty = 1
  const explicitQtyMatch = lower.match(/\b(?:số lượng|so luong)\s*[:=]?\s*(\d+)\b/i)
    || lower.match(/\bsl\s*[:=]\s*(\d+)\b/i)
    || lower.match(/\bsl\s+(\d+)\b/i)
  if (explicitQtyMatch) {
    qty = parseInt(explicitQtyMatch[1], 10) || 1
  } else {
    const machineMatch = raw.match(/(\d+)\s*(?:máy|bơm|hệ|cụm|bộ|con|cái)\b/i)
    if (machineMatch) {
      qty = parseInt(machineMatch[1], 10) || 1
    }
  }

  // 5. Cấu hình vận hành (Luân phiên, dự phòng, đồng thời)
  let config = 'Chạy đơn'
  if (/2 bơm.*luân phiên|luân phiên.*2 bơm|2 máy.*luân phiên/i.test(lower)) config = 'Cụm 2 máy luân phiên'
  else if (/1 hoạt động.*1 dự phòng|1 chạy.*1 dự phòng/i.test(lower)) config = '1 hoạt động + 1 dự phòng'
  else if (/đồng thời/i.test(lower)) config = 'Chạy luân phiên + đồng thời'
  else if (/cụm|hệ/i.test(lower)) config = 'Cụm thiết bị trọn gói'

  // 6. Phụ kiện & đồ đi kèm chuẩn thực tế MEP
  const accessories = []
  if (mount.type === 'blower') {
    accessories.push('Đĩa phân phối khí thô / tinh RT 270')
    accessories.push('Van 1 chiều lá lật & Khớp nối mềm chống rung')
    accessories.push('Đồng hồ đo áp suất khí & Van an toàn xả áp')
    if (config.includes('luân phiên') || config.includes('dự phòng') || /tủ/i.test(lower)) {
      accessories.push('Tủ điện điều khiển luân phiên 2 máy thổi khí')
    }
  } else if (mount.type === 'submersible') {
    accessories.push('Khớp nối nhanh (Auto-coupling) & Cặp phao báo mức nước')
    accessories.push('Cáp inox 304 treo bơm chuyên dụng')
    if (config.includes('luân phiên') || config.includes('dự phòng') || /tủ/i.test(lower)) {
      accessories.push('Tủ điện điều khiển luân phiên tự động (SL series)')
    }
  } else if (mount.type === 'mixer') {
    accessories.push('Thanh trượt inox & giá đỡ định vị')
    accessories.push('Cáp nâng hạ inox 304 chuyên dụng')
  } else if (mount.type === 'cabinet') {
    accessories.push('Aptomat chống rò, Khởi động từ & Rơ le nhiệt bảo vệ mất pha')
  } else if (mount.type === 'diffuser') {
    accessories.push('Co ren nối ống uPVC/inox & đai xiết cố định')
  } else if (mount.type === 'surface') {
    if (/tủ điều khiển|tủ điện/i.test(lower) || config.includes('luân phiên') || config.includes('dự phòng')) {
      accessories.push('Tủ điện điều khiển luân phiên tự động')
    }
    if (/bình áp 300l|bình tích áp 300l/i.test(lower)) accessories.push('Bình tích áp 300L (Varem/Aquasystem)')
    else if (/bình áp 250l|bình tích áp 250l/i.test(lower)) accessories.push('Bình tích áp 250L')
    else if (/tăng áp|tưới/i.test(lower) || /bình áp/i.test(lower)) accessories.push('Bình tích áp & Cảm biến áp suất')
    accessories.push('Khớp nối mềm cao su chống rung')
  } else {
    accessories.push('Bộ phụ kiện lắp đặt tiêu chuẩn T&T')
  }

  // Tên tiêu đề ngắn gọn
  let title = raw.split(/[:.]/)[0].trim()
  if (title.length > 60) title = title.substring(0, 60) + '...'
  if (!title) title = `Hạng mục ${index}`

  return {
    id: `req_${Date.now()}_${index}`,
    index,
    title,
    rawText: raw,
    mountType: mount.type,
    mountLabel: mount.label,
    subCategory: mount.subCategory,
    flow, // m3/h
    head, // m
    power, // kW
    qty,
    config,
    accessories
  }
}

/**
 * 3. Phân tích thông số kỹ thuật của sản phẩm trong kho dữ liệu app
 */
export function analyzeProductDetails(p) {
  const name = (p.name || '').trim()
  const nameLower = name.toLowerCase()
  const groupLower = (p.group || p.category || p.listName || '').toLowerCase()
  const descLower = (p.desc || p.description || p.webDesc || '').toLowerCase()
  const allText = `${nameLower} ${groupLower} ${descLower}`

  // 1. Phân loại thiết bị đặc thù
  // A. Đĩa phân phối khí
  const isDiffuser = /đĩa phân phối|dia phan phoi|đĩa tán khí|dia tan khi|rt\s*270|rt-270/i.test(nameLower)

  // B. Máy khuấy chìm
  const isMixer = !isDiffuser && (/máy khuấy|khuay chim/i.test(groupLower) || /\bsm220/i.test(nameLower))

  // C. Tủ điện điều khiển
  const isCabinet = !isDiffuser && !isMixer && (
    /tủ điện/i.test(groupLower) || (/tủ điện/i.test(nameLower) && !/bơm/i.test(nameLower)) || /\bsl\d+-/i.test(nameLower)
  )

  // D. Cáp inox
  const isCable = /cáp inox|cap inox/i.test(nameLower)

  // E. Máy thổi khí / Con sò / Roots Blower
  const isBlower = !isDiffuser && !isMixer && !isCabinet && !isCable && (
    /thổi khí|thoi khi|con sò|quạt sò|đầu thổi/i.test(groupLower)
    || /\bgb\s*\d|\bgb\d|\brl[-_\s]*\d/i.test(nameLower)
    || (/thổi khí|roots blower|ring blower/i.test(nameLower))
  )

  // F. Bơm chìm (nước thải / hố thu / giếng khoan) - Chỉ là bơm nước
  const isSubmersible = !isBlower && !isMixer && !isCabinet && !isDiffuser && !isCable && (
    /chìm|chim|submersible|thải|thai|hố pít|ho pit|hố móng|ho mong|hút bùn|hut bun|cánh cắt|cat rac|wq|shm|dwmt|kbz|krs|4sl|6sl|r95|r 150|giếng|gieng|hỏa tiễn|hoa tien/i.test(allText)
    || /\b\d*wq\b/i.test(nameLower)
    || /\bshm?\d/i.test(nameLower)
    || /\bdwmt\d/i.test(nameLower)
  ) && !/trục đứng|truc dung|cdlf|tăng áp|tang ap|mhi|bơm cạn|bom can/i.test(nameLower)

  const isDeepWell = !isBlower && /giếng|gieng|hỏa tiễn|hoa tien|4slm|6slm|4sl|6sl|6sp|r95|r 150/i.test(allText)

  // 2. Tính toán Công suất (kW)
  let powerKw = null
  if (p.powerKw && !isNaN(parseFloat(p.powerKw))) {
    powerKw = parseFloat(p.powerKw)
  } else if (p.powerHp && !isNaN(parseFloat(p.powerHp))) {
    powerKw = Number((parseFloat(p.powerHp) * 0.7457).toFixed(1))
  } else if (isBlower) {
    // Xử lý model GB: GB 90 -> 0.09kW, GB 750 -> 0.75kW, GB 1100 -> 1.1kW, GB 4000 -> 4.0kW, GB 15000 -> 15kW
    const gbMatch = nameLower.match(/gb\s*(\d+)/i)
    if (gbMatch) {
      const watts = parseInt(gbMatch[1], 10)
      if (watts >= 50) powerKw = Number((watts / 1000).toFixed(2))
    } else {
      const rlMatch = nameLower.match(/rl[-_\s]*(\d+)/i)
      if (rlMatch) {
        const dn = parseInt(rlMatch[1], 10)
        powerKw = dn === 40 ? 2.2 : dn === 50 ? 3.7 : dn === 65 ? 5.5 : dn === 80 ? 7.5 : dn === 100 ? 15.0 : dn === 125 ? 22.0 : dn === 150 ? 30.0 : dn === 200 ? 45.0 : 5.5
      }
    }
  } else if (isMixer) {
    // SM220/750 -> 0.75kW, SM220/1500 -> 1.5kW
    const smMatch = nameLower.match(/sm220\/(\d+)/i)
    if (smMatch) {
      powerKw = Number((parseInt(smMatch[1], 10) / 1000).toFixed(2))
    }
  } else if (isCabinet) {
    // SL220 -> 2.2kW, SL380 -> 4.0kW, SL750 -> 7.5kW, SL1500 -> 15.0kW
    const slMatch = nameLower.match(/sl(\d+)/i)
    if (slMatch) {
      const code = parseInt(slMatch[1], 10)
      powerKw = code === 220 ? 2.2 : code === 380 ? 4.0 : code === 750 ? 7.5 : code === 1500 ? 15.0 : null
    }
  }

  if (!powerKw) {
    const kwMatch = nameLower.match(/(\d+(?:[.,]\d+)?)\s*kw\b/)
    if (kwMatch) powerKw = parseFloat(kwMatch[1].replace(',', '.'))
    else {
      const hpMatch = nameLower.match(/(\d+(?:[.,]\d+)?)\s*hp\b/)
      if (hpMatch) powerKw = Number((parseFloat(hpMatch[1].replace(',', '.')) * 0.7457).toFixed(1))
    }
  }

  // 3. Tính toán Cột áp Head (m) hoặc Áp suất thổi khí
  let head = null
  if (p.head && !isNaN(parseFloat(p.head))) {
    head = parseFloat(p.head)
  } else if (isBlower) {
    const isTwoStage = /\/2\b|2 tầng cánh/i.test(allText)
    const pVal = powerKw || 1.5
    if (isTwoStage) {
      head = Number((2.8 + pVal * 0.4).toFixed(1))
    } else {
      head = Number((1.5 + pVal * 0.25).toFixed(1))
    }
  } else {
    const hMatch = allText.match(/(?:h\s*[:=]?\s*|hmax\s*[:=]?\s*)(\d+(?:[.,]\d+)?)\s*m(?![a-zà-ỹ0-9_])/i)
    if (hMatch) {
      head = parseFloat(hMatch[1].replace(',', '.'))
    } else {
      const wqMatch = name.match(/\b\d*WQ(\d+)[-_](\d+)/i)
      if (wqMatch) {
        head = parseFloat(wqMatch[2])
      } else {
        const dwmtMatch = name.match(/DWMT(\d+)[-_](\d+)/i)
        if (dwmtMatch) {
          head = parseFloat(dwmtMatch[2])
        } else {
          const shmMatch = name.match(/SHM?(\d+)[-_](\d+)/i)
          if (shmMatch) {
            head = parseFloat(shmMatch[2])
          } else {
            const cmInd = name.match(/\bCM(\d+)[-_](\d+)/i)
            if (cmInd) {
              const imp = parseInt(cmInd[2], 10)
              head = imp === 160 ? 28 : imp === 200 ? 45 : imp === 250 ? 65 : imp
            } else {
              const mhiM = name.match(/MHI[-_\s]*(\d{1,2})(\d{2})/i)
              if (mhiM) {
                const stages = parseInt(mhiM[2], 10)
                head = stages * 10
              } else {
                const cdlfMatch = name.match(/CDLF\s*(\d+)[-_](\d+)/i)
                if (cdlfMatch) {
                  const qNom = parseInt(cdlfMatch[1], 10)
                  const stages = parseInt(cdlfMatch[2], 10)
                  const stageHead = qNom >= 42 ? 16.5 : qNom >= 32 ? 15 : 13
                  head = Math.round(stages * stageHead)
                }
              }
            }
          }
        }
      }
    }
  }

  // 4. Tính toán Lưu lượng Flow (m3/h)
  let flow = null
  if (p.flow && !isNaN(parseFloat(p.flow))) {
    flow = parseFloat(p.flow)
  } else if (isBlower) {
    const isTwoStage = /\/2\b|2 tầng cánh/i.test(allText)
    const pVal = powerKw || 1.5
    if (pVal <= 0.1) flow = 30
    else if (pVal <= 0.25) flow = 55
    else if (pVal <= 0.4) flow = 75
    else if (pVal <= 0.6) flow = 100
    else if (pVal <= 0.8) flow = 135
    else if (pVal <= 1.2) flow = 175
    else if (pVal <= 1.6) flow = 210
    else if (pVal <= 2.3) flow = 270
    else if (pVal <= 3.2) flow = 340
    else if (pVal <= 4.2) flow = 420
    else if (pVal <= 5.8) flow = 520
    else if (pVal <= 7.8) flow = 650
    else if (pVal <= 10.0) flow = 850
    else if (pVal <= 12.0) flow = 1050
    else flow = 1300
    if (isTwoStage) flow = Math.round(flow * 0.85)
  } else {
    const qMatch = allText.match(/(?:q\s*[:=]?\s*|qmax\s*[:=]?\s*)(\d+(?:[.,]\d+)?)\s*(?:m3\/h|m³\/h)/i)
    if (qMatch) {
      flow = parseFloat(qMatch[1].replace(',', '.'))
    } else {
      const wqMatch = name.match(/\b\d*WQ(\d+)[-_]/i)
      if (wqMatch) {
        flow = parseFloat(wqMatch[1])
      } else {
        const dwmtMatch = name.match(/DWMT(\d+)[-_]/i)
        if (dwmtMatch) {
          flow = parseFloat(dwmtMatch[1])
        } else {
          const shmMatch = name.match(/SHM?(\d+)[-_]/i)
          if (shmMatch) {
            flow = parseFloat(shmMatch[1])
          } else {
            const cmInd = name.match(/\bCM(\d+)[-_]/i)
            if (cmInd) {
              const dn = parseInt(cmInd[1], 10)
              flow = dn === 32 ? 15 : dn === 40 ? 25 : dn === 50 ? 40 : dn === 65 ? 60 : dn
            } else {
              const mhiM = name.match(/MHI[-_\s]*(\d{1,2})(\d{2})/i)
              if (mhiM) {
                flow = parseInt(mhiM[1], 10)
              } else {
                const cdlfMatch = name.match(/CDLF\s*(\d+)[-_]/i)
                if (cdlfMatch) {
                  flow = parseFloat(cdlfMatch[1])
                }
              }
            }
          }
        }
      }
    }
  }

  // 5. Điện áp
  const is3Phase = /380|3 pha/i.test(allText) || (powerKw && powerKw >= 3.0)
  const voltage = is3Phase ? '380V (3 pha)' : '220V (1 pha)'

  // 6. Gán mountType và nhãn chuẩn hóa
  let mountType = 'surface'
  let mountLabel = 'Bơm cạn'
  if (isBlower) {
    mountType = 'blower'
    mountLabel = 'Thổi khí con sò'
  } else if (isMixer) {
    mountType = 'mixer'
    mountLabel = 'Máy khuấy chìm'
  } else if (isCabinet) {
    mountType = 'cabinet'
    mountLabel = 'Tủ điện điều khiển'
  } else if (isDiffuser) {
    mountType = 'diffuser'
    mountLabel = 'Đĩa phân phối khí'
  } else if (isCable) {
    mountType = 'cable'
    mountLabel = 'Cáp inox'
  } else if (isSubmersible) {
    mountType = 'submersible'
    mountLabel = 'Bơm chìm'
  }

  // Ảnh sản phẩm
  let image = null
  if (Array.isArray(p.webImages) && p.webImages.length > 0 && p.webImages[0]) image = p.webImages[0]
  else if (Array.isArray(p.images) && p.images.length > 0 && p.images[0]) image = p.images[0]
  else if (typeof p.image === 'string' && p.image && p.image !== '/logo.png') image = p.image
  else if (typeof p.imageUrl === 'string' && p.imageUrl && p.imageUrl !== '/logo.png') image = p.imageUrl

  if (!image) {
    if (isBlower) image = '/pump_horizontal_blue.jpg'
    else if (isSubmersible) image = '/pump_submersible.jpg'
    else if (/cdlf|trục đứng|truc dung/i.test(nameLower)) image = '/pump_vertical_cdlf.jpg'
    else image = '/pump_horizontal_blue.jpg'
  }

  return {
    ...p,
    image,
    resolvedImage: image,
    isBlower,
    isMixer,
    isCabinet,
    isDiffuser,
    isCable,
    isSubmersible,
    isDeepWell,
    mountType,
    mountLabel,
    calcHead: head,
    calcFlow: flow,
    calcPower: powerKw,
    calcVoltage: voltage
  }
}

/**
 * 4. Thuật toán tính độ phù hợp kỹ thuật (Match Accuracy %)
 */
export function calculateMatchScore(req, product) {
  // ── 1. ĐỐI SOÁT THEO LOẠI THIẾT BỊ ĐẶC THÙ (MÁY THỔI KHÍ / KHUẤY / TỦ / ĐĨA) ──
  if (req.mountType === 'blower' || req.mountType === 'submersible_blower') {
    if (!product.isBlower) {
      return { score: 0, accuracy: 0, isFit: false, reason: '❌ Sai chủng loại (Cần Máy thổi khí con sò, model này là máy bơm nước)' }
    }
    // Chấm điểm máy thổi khí: Công suất P (50%) + Lưu lượng Q (40%) + Điện áp (10%)
    let pScore = 80
    if (req.power && product.calcPower) {
      const pDiff = Math.abs(product.calcPower - req.power)
      if (pDiff <= 0.1) pScore = 100
      else if (pDiff <= 0.5) pScore = 94
      else if (pDiff <= 1.5) pScore = 82
      else pScore = Math.max(20, 65 - pDiff * 8)
    }
    let qScore = 80
    if (req.flow && product.calcFlow) {
      const ratio = product.calcFlow / req.flow
      if (ratio >= 0.95 && ratio <= 1.25) qScore = 98 - Math.abs(ratio - 1.05) * 30
      else if (ratio >= 0.75 && ratio <= 1.5) qScore = 86 - Math.abs(ratio - 1.05) * 20
      else qScore = Math.max(25, 65 - Math.abs(ratio - 1.0) * 15)
    }
    let acc = Math.round(pScore * 0.55 + qScore * 0.45)
    acc = Math.min(99, Math.max(35, acc))
    return {
      score: acc,
      accuracy: acc,
      isHighMatch: acc >= 90,
      headRatio: null,
      flowRatio: req.flow && product.calcFlow ? Number((product.calcFlow / req.flow).toFixed(2)) : null,
      reason: `Máy thổi khí con sò đạt chuẩn: Công suất P=${product.calcPower || '...'}kW | Lưu lượng Q≈${product.calcFlow || '...'}m³/h | Điện áp ${product.calcVoltage}`
    }
  }

  if (req.mountType === 'mixer') {
    if (!product.isMixer) {
      return { score: 0, accuracy: 0, isFit: false, reason: '❌ Cần Máy khuấy chìm' }
    }
    let acc = 95
    if (req.power && product.calcPower) {
      const diff = Math.abs(product.calcPower - req.power)
      acc = diff <= 0.2 ? 99 : 92
    }
    return {
      score: acc,
      accuracy: acc,
      isHighMatch: true,
      reason: `Máy khuấy chìm xử lý nước thải: Công suất ${product.calcPower || '...'}kW | Inox 304 cao cấp`
    }
  }

  if (req.mountType === 'cabinet') {
    if (!product.isCabinet) {
      return { score: 0, accuracy: 0, isFit: false, reason: '❌ Cần Tủ điện điều khiển' }
    }
    let acc = 92
    if (req.power && product.calcPower) {
      acc = product.calcPower >= req.power ? 98 : 75
    }
    return {
      score: acc,
      accuracy: acc,
      isHighMatch: acc >= 90,
      reason: `Tủ điện tử thông minh tự động bảo vệ mất pha, quá tải: Phù hợp công suất ≤ ${product.calcPower || '...'}kW`
    }
  }

  if (req.mountType === 'diffuser') {
    if (!product.isDiffuser) {
      return { score: 0, accuracy: 0, isFit: false, reason: '❌ Cần Đĩa phân phối khí' }
    }
    return {
      score: 98,
      accuracy: 98,
      isHighMatch: true,
      reason: `Đĩa phân phối khí thô RT 270 chuyên dụng cho bể hiếu khí & máy thổi khí`
    }
  }

  // ── 2. ĐỐI SOÁT BƠM NƯỚC (LOẠI BỎ THỔI KHÍ / TỦ ĐIỆN / ĐĨA RA KHỎI POOL BƠM NƯỚC) ──
  if (product.isBlower || product.isCabinet || product.isMixer || product.isDiffuser || product.isCable) {
    return {
      score: 0,
      accuracy: 0,
      isFit: false,
      reason: '❌ Sản phẩm không phải là máy bơm nước cần tìm'
    }
  }

  // ── ĐIỀU KIỆN TIÊN QUYẾT BƠM NƯỚC: BƠM CẠN vs BƠM CHÌM ───────────────────
  if (req.mountType === 'submersible' && !product.isSubmersible) {
    return {
      score: 0,
      accuracy: 0,
      isFit: false,
      reason: '❌ Sai chủng loại (Khách cần BƠM CHÌM, model này là Bơm cạn)'
    }
  }
  if (req.mountType === 'surface' && product.isSubmersible) {
    return {
      score: 0,
      accuracy: 0,
      isFit: false,
      reason: '❌ Sai chủng loại (Khách cần BƠM CẠN, model này là Bơm chìm)'
    }
  }

  // Tuyệt đối không dùng bơm hỏa tiễn / giếng khoan (4SL, 6SL, 6SP, R95, R150) cho các hạng mục thoát sàn, hố móng, nước thải
  const isSewageReq = /thải|thai|thoát|thoat|hố pít|ho pit|hố móng|ho mong|tầng hầm|tang ham|hạ tầng|ha tang|nước đọng/i.test((req.title || '') + ' ' + (req.rawText || ''))
  if (isSewageReq && product.isDeepWell) {
    return {
      score: 0,
      accuracy: 0,
      isFit: false,
      reason: '❌ Không phù hợp (Bơm hỏa tiễn/giếng khoan không thể dùng cho hố gom nước thải/thoát sàn)'
    }
  }

  // Tuyệt đối không dùng bơm mini bể cá cho MEP tòa nhà
  const isMicroPump = /hóa chất mini|mini|bể cá|\bmp-\d|bơm màng mini/i.test(product.name + ' ' + (product.group || ''))
  const isCivilBuildingReq = /cấp nước|tăng áp|sinh hoạt|thoát sàn|nước thải|tầng hầm|hố pít|hố móng|tưới|bể chứa/i.test((req.title || '') + ' ' + (req.rawText || ''))
  if (isCivilBuildingReq && isMicroPump) {
    return {
      score: 0,
      accuracy: 0,
      isFit: false,
      reason: '❌ Bơm mini/hóa chất không dùng cho hệ cơ điện tòa nhà'
    }
  }

  // ── TÍNH ĐIỂM CỘT ÁP HEAD (Trọng số 45%) ──────────────────────────────
  let headScore = 30
  if (req.head && product.calcHead) {
    const ratio = product.calcHead / req.head
    if (ratio >= 1.0 && ratio <= 1.25) {
      headScore = 100 - (ratio - 1.0) * 30
    } else if (ratio >= 0.95 && ratio < 1.0) {
      headScore = 90 - (1.0 - ratio) * 150
    } else if (ratio > 1.25 && ratio <= 1.45) {
      headScore = 88 - (ratio - 1.25) * 50
    } else if (ratio < 0.95) {
      headScore = Math.max(10, 75 - (0.95 - ratio) * 200)
    } else {
      headScore = Math.max(10, 70 - (ratio - 1.45) * 40)
    }
  } else if (!req.head) {
    headScore = 80
  }

  // ── TÍNH ĐIỂM LƯU LƯỢNG FLOW (Trọng số 40%) ───────────────────────────
  let flowScore = 30
  if (req.flow && product.calcFlow) {
    const ratio = product.calcFlow / req.flow
    if (ratio >= 0.95 && ratio <= 1.25) {
      flowScore = 100 - Math.abs(ratio - 1.05) * 30
    } else if (ratio >= 0.85 && ratio < 0.95) {
      flowScore = 88 - (0.95 - ratio) * 120
    } else if (ratio > 1.25 && ratio <= 1.55) {
      flowScore = 85 - (ratio - 1.25) * 45
    } else {
      flowScore = Math.max(15, 60 - Math.abs(ratio - 1.0) * 25)
    }
  } else if (!req.flow) {
    flowScore = 80
  }

  // ── TÍNH ĐIỂM CÔNG SUẤT P (Trọng số 15%) ──────────────────────────────
  let powerScore = 80
  if (req.power) {
    if (product.calcPower) {
      const pDiff = Math.abs(product.calcPower - req.power)
      if (pDiff <= 0.5) powerScore = 100
      else if (pDiff <= 1.5) powerScore = 92
      else if (pDiff <= 3.0) powerScore = 75
      else powerScore = Math.max(10, 60 - pDiff * 8)
    } else {
      powerScore = 40
    }
  }

  // Điểm cộng theo ngành ứng dụng
  let appBonus = 0
  if (/tăng áp/i.test((req.title || '') + ' ' + (req.rawText || ''))) {
    if (/tăng áp biến tần|mhi/i.test(product.name + ' ' + (product.group || ''))) appBonus += 8
    else if (/cm40-160|cm32-160/i.test(product.name)) appBonus += 6
  }

  const hasImage = Boolean(product.resolvedImage && product.resolvedImage !== '/logo.png')
  const bonus = (hasImage ? 2 : 0) + appBonus

  let finalAccuracy = Math.round(headScore * 0.45 + flowScore * 0.40 + powerScore * 0.15 + bonus)
  finalAccuracy = Math.min(99, Math.max(15, finalAccuracy))

  let reason = ''
  if (product.isSubmersible) {
    reason = `Bơm chìm đạt chuẩn hố nước thải: Cột áp H=${product.calcHead || '...'}m (Đạt yêu cầu ${req.head || '...'}m); Q=${product.calcFlow || '...'}m³/h`
  } else {
    reason = `Bơm cạn ly tâm đạt chuẩn: Cột áp H=${product.calcHead || '...'}m (Đạt yêu cầu ${req.head || '...'}m); Q=${product.calcFlow || '...'}m³/h`
  }

  return {
    score: finalAccuracy,
    accuracy: finalAccuracy,
    isHighMatch: finalAccuracy >= 90,
    headRatio: req.head && product.calcHead ? Number((product.calcHead / req.head).toFixed(2)) : null,
    flowRatio: req.flow && product.calcFlow ? Number((product.calcFlow / req.flow).toFixed(2)) : null,
    reason
  }
}

/**
 * 5. Bộ giải toán toàn diện cho danh sách yêu cầu dự án
 */
export function solveProjectRequirements(requirementsList, allProducts = []) {
  if (!Array.isArray(requirementsList) || requirementsList.length === 0) return []

  const normalizedProducts = allProducts.map(analyzeProductDetails)

  return requirementsList.map((req, idx) => {
    // Lọc sản phẩm đúng loại danh mục
    const candidatePool = normalizedProducts.filter(p => {
      if (req.mountType === 'diffuser') return p.isDiffuser
      if (req.mountType === 'mixer') return p.isMixer
      if (req.mountType === 'cabinet') return p.isCabinet
      if (req.mountType === 'blower' || req.mountType === 'submersible_blower') return p.isBlower
      if (req.mountType === 'submersible') return p.isSubmersible && !p.isBlower && !p.isMixer && !p.isDiffuser
      if (req.mountType === 'surface') return !p.isSubmersible && !p.isBlower && !p.isCabinet && !p.isMixer && !p.isDiffuser
      return true
    })

    const scoredList = candidatePool.map(p => {
      const match = calculateMatchScore(req, p)
      return {
        product: p,
        ...match
      }
    }).filter(item => item.accuracy > 0)
      .sort((a, b) => b.accuracy - a.accuracy)

    const bestMatch = scoredList[0] || null

    let altMatch = null
    if (scoredList.length > 1) {
      altMatch = scoredList.find((item, i) => i > 0 && Math.abs(item.product.price - (bestMatch?.product?.price || 0)) > 0) || scoredList[1]
    }

    return {
      requirement: req,
      bestMatch: bestMatch ? {
        ...bestMatch.product,
        image: bestMatch.product.image || bestMatch.product.resolvedImage || (bestMatch.product.isSubmersible ? '/pump_submersible.jpg' : '/pump_vertical_cdlf.jpg'),
        accuracy: bestMatch.accuracy,
        isHighMatch: bestMatch.isHighMatch,
        reason: bestMatch.reason
      } : null,
      altMatch: altMatch ? {
        ...altMatch.product,
        image: altMatch.product.image || altMatch.product.resolvedImage || (altMatch.product.isSubmersible ? '/pump_submersible.jpg' : '/pump_vertical_cdlf.jpg'),
        accuracy: altMatch.accuracy,
        isHighMatch: altMatch.isHighMatch,
        reason: altMatch.reason
      } : null,
      topCandidates: scoredList.slice(0, 8)
    }
  })
}

/**
 * MẪU BÀI TOÁN THỰC TẾ 1 (Theo ảnh 1 của khách gửi)
 */
export const SAMPLE_PROJECT_1_TEXT = `CỤM BƠM CẤP NƯỚC SINH HOẠT. 1 CỤM GỒM 2 BƠM HOẠT ĐỘNG LUÂN PHIÊN. CÔNG SUẤT 1 BƠM: Q=45M3/H, H=100M. Công suất: 4.0kW. 1 máy
CỤM BƠM TĂNG ÁP: Q=15M3/H, H=20M. 2 BƠM LÀM VIỆC LUÂN PHIÊN. Công suất: 4.0kW. 1 máy
MÁY BƠM CHÌM THOÁT NƯỚC THẢI SINH HOẠT RA HẠ TẦNG. 1 CỤM GỒM 2 BƠM HOẠT ĐỘNG LUÂN PHIÊN CÓ CHẾ ĐỘ HOẠT ĐỘNG ĐỒNG THỜI. Q=30M3/H, H=20M. Công suất: 2.0kW. 1 máy
MÁY BƠM CHÌM THOÁT NƯỚC SÀN TẦNG HẦM. 1 CỤM GỒM 2 BƠM HOẠT ĐỘNG LUÂN PHIÊN CÓ CHẾ ĐỘ HOẠT ĐỘNG ĐỒNG THỜI. CÔNG SUẤT 1 BƠM: Q=15M3/H, H=20M. Công suất: 8.0kW. 1 máy
MÁY BƠM CHÌM THOÁT NƯỚC SÀN TẦNG HẦM. 1 CỤM GỒM 2 BƠM HOẠT ĐỘNG LUÂN PHIÊN CÓ CHẾ ĐỘ HOẠT ĐỘNG ĐỒNG THỜI. CÔNG SUẤT 1 BƠM: Q=20M3/H, H=20M. Công suất: 3.0kW. 1 máy
MÁY BƠM CHÌM THOÁT NƯỚC HỐ PÍT. 1 CỤM GỒM 1 BƠM HOẠT ĐỘNG. CÔNG SUẤT 1 BƠM: Q=5M3/H, H=15M. Công suất: 8.0kW. 1 máy`

/**
 * MẪU BÀI TOÁN THỰC TẾ 2 (Theo ảnh 2 của khách gửi)
 */
export const SAMPLE_PROJECT_2_TEXT = `Bơm cấp nước bể chứa: Q=20m3/h, H=40m (1 hoạt động, 1 dự phòng) + Tủ điều khiển. SL: 1 HỆ
Bơm tăng áp: Q=20m3/h, H=20m (1 hoạt động, 1 dự phòng) + Tủ điều khiển + Bình áp 300L. SL: 1 HỆ
Bơm tưới: Q=12m3/h, H=45m (1 hoạt động, 1 dự phòng) + Tủ điều khiển + Bình áp 250L. SL: 1 HỆ`

/**
 * MẪU BÀI TOÁN THỰC TẾ 3 (Hệ thống Xử lý nước thải & Thổi khí con sò)
 */
export const SAMPLE_PROJECT_3_TEXT = `Máy thổi khí con sò cấp oxy bể hiếu khí: Q=210m3/h, công suất 1.5kW, 380V. SL: 2 máy luân phiên
Máy khuấy chìm bể điều hòa nước thải: Công suất 0.75kW inox toàn bộ. SL: 1 máy
Đĩa phân phối khí thô RT 270 cho đáy bể sục khí. SL: 10 cái
Tủ điện điều khiển luân phiên 2 máy bơm tự động SL750. SL: 1 bộ`
