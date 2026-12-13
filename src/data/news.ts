export interface BuddhistNewsArticle {
  id: string;
  title: string;
  category: "phat_su" | "chanh_niem" | "thien_ly";
  categoryLabel: string;
  publishedAt: string;
  readMinutes: number;
  image: string;
  excerpt: string;
  paragraphs: string[];
  sourceLabel: string;
}

export const BUDDHIST_NEWS_ARTICLES: BuddhistNewsArticle[] = [
  {
    id: "news-vesak-hoa-binh",
    title: "Ý nghĩa thực hành từ bi và giữ giới trong mùa lễ hội Phật giáo",
    category: "phat_su",
    categoryLabel: "Phật sự & Lễ hội",
    publishedAt: "03/12/2026",
    readMinutes: 4,
    image: "/images/ommani/buddhist-teachings.jpg",
    excerpt:
      "Mỗi dịp Rằm, Mùng Một hay Đại lễ Phật Đản, Vu Lan là cơ hội để người con Phật quay về soi sáng tự tâm và lan tỏa năng lượng an lành.",
    sourceLabel: "Ban Biên Tập tichphuoconline",
    paragraphs: [
      "Trong truyền thống Phật giáo Việt Nam, các ngày Rằm (15 Âm lịch), Mùng Một (1 Âm lịch) và những ngày lễ lớn như Phật Đản, Vu Lan hay Vía Bồ Tát Quán Thế Âm không chỉ là dịp lễ bái hình thức, mà còn là cột mốc nhắc nhở hành giả quay về với đời sống tỉnh thức.",
      "Khi cùng gia đình hoặc đạo tràng ăn chay, tụng một thời kinh ngắn, giữ lời nói ái ngữ và làm một việc thiện nhỏ trong ngày lành, tâm thức dễ dàng lắng dịu và kết nối sâu sắc hơn với lòng biết ơn.",
      "Tại tichphuoconline, cơ chế nhân đôi điểm công đức (x2) vào những ngày này mang ý nghĩa khích lệ tinh thần: gieo thêm một nhịp chánh niệm giữa cuộc sống bận rộn, không áp lực nhưng bền bỉ qua từng tháng ngày.",
    ],
  },
  {
    id: "news-thien-10-phut",
    title: "10 phút thở chánh niệm mỗi sáng: Cách đơn giản để bớt lo âu",
    category: "chanh_niem",
    categoryLabel: "Chánh niệm đời sống",
    publishedAt: "01/12/2026",
    readMinutes: 3,
    image: "/images/ommani/img-4.jpg",
    excerpt:
      "Không cần ngồi kiết già hàng giờ mới gọi là thiền. Chỉ cần 10 phút nhận biết hơi thở vào ra trước khi bắt đầu công việc đã đủ tạo khoảng lặng quý giá.",
    sourceLabel: "Chuyên mục Sống Tỉnh Thức",
    paragraphs: [
      "Nhiều người mới tập thiền thường e ngại vì cho rằng phải dứt sạch mọi suy nghĩ mới đạt kết quả. Thực tế, mục đích của thiền chánh niệm là nhận biết suy nghĩ đang khởi lên mà không chạy theo hay phán xét chúng.",
      "Bạn có thể ngồi thẳng lưng trên ghế hoặc tọa cụ, đặt hẹn giờ 10 phút trong Phòng Tu Tập, lắng nghe tiếng chuông khai thiền và theo dõi nhịp hít vào 4 giây, giữ nhẹ 2 giây, thở ra 6 giây.",
      "Chỉ sau vài tuần duy trì đều đặn, sự nhạy bén với cảm xúc và khả năng giữ bình tĩnh trước áp lực công việc sẽ cải thiện rõ rệt.",
    ],
  },
  {
    id: "news-y-nghia-trang-hat",
    title: "Vì sao tràng hạt truyền thống thường có 108 hạt?",
    category: "thien_ly",
    categoryLabel: "Thiền & Triết lý",
    publishedAt: "28/11/2026",
    readMinutes: 5,
    image: "/images/ommani/img-2.jpg",
    excerpt:
      "Con số 108 tượng trưng cho 108 phiền não cần chuyển hóa. Mỗi lần lần qua một hạt là một lần nhắc tâm trở về hiện tại.",
    sourceLabel: "Tìm hiểu Pháp khí",
    paragraphs: [
      "Trong Phật giáo Đại thừa và Kim Cương thừa, chuỗi tràng hạt 108 hạt là pháp khí quen thuộc giúp hành giả nhiếp tâm khi trì chú hoặc niệm danh hiệu Phật.",
      "Theo kinh điển, con số 108 biểu trưng cho 108 thứ phiền não phát sinh từ 6 căn (mắt, tai, mũi, lưỡi, thân, ý) tiếp xúc với 6 trần, tạo nên các trạng thái ưa, ghét, si mê trong ba đời quá khứ, hiện tại và vị lai.",
      "Khi lần tràng hạt điện tử trên điện thoại hoặc máy tính, điều quan trọng nhất vẫn là sự có mặt trọn vẹn ở từng nhịp chạm: một hạt đi qua, một niệm an lành khởi lên.",
    ],
  },
  {
    id: "news-hoa-dang-hoi-huong",
    title: "Nghệ thuật hồi hướng công đức: Niềm vui khi chia sẻ bình an",
    category: "thien_ly",
    categoryLabel: "Thiền & Triết lý",
    publishedAt: "25/11/2026",
    readMinutes: 4,
    image: "/images/ommani/img-7.jpg",
    excerpt:
      "Hồi hướng giống như lấy một ngọn nến thắp sáng cho trăm ngọn nến khác — ánh sáng của riêng mình không hề vơi đi mà còn rực rỡ hơn.",
    sourceLabel: "Phật học Phổ thông",
    paragraphs: [
      "Sau mỗi thời kinh hay buổi ngồi thiền, người học Phật thường đọc bài kệ hồi hướng. Đây là bước chuyển hóa từ lợi ích cá nhân sang tâm nguyện rộng mở cho gia đình, người thân và muôn loài.",
      "Khi bạn viết một lời hồi hướng ngắn trước khi hoàn thành phiên tu tập, hành động tưởng như nhỏ bé ấy giúp tâm bớt chấp trước vào thành tích điểm số và nuôi dưỡng tâm từ bi tự nhiên.",
    ],
  },
  {
    id: "news-tieng-mo-chuong",
    title: "Tiếng mõ và tiếng chuông gia trì trong nếp sống thiền môn",
    category: "phat_su",
    categoryLabel: "Phật sự & Lễ hội",
    publishedAt: "21/11/2026",
    readMinutes: 4,
    image: "/images/ommani/img-6.jpg",
    excerpt:
      "Mõ giữ nhịp đều đặn như dòng nước chảy êm, còn tiếng chuông ngân vang như lời nhắc tỉnh thức giữa những bộn bề.",
    sourceLabel: "Văn hóa Thiền môn",
    paragraphs: [
      "Mỗi khi bước vào chánh điện, âm thanh đầu tiên đánh thức sự trang nghiêm chính là ba hồi chuông trầm ấm, tiếp theo là nhịp mõ đều đặn dẫn dắt đại chúng đồng thanh tụng kinh.",
      "Trong không gian tu tập trực tuyến, nút Gõ mõ đặt ngay bên cạnh trang kinh giúp người đọc giữ được nhịp điệu chậm rãi, rõ ràng từng câu chữ mà không bị đọc lướt quá nhanh.",
    ],
  },
  {
    id: "news-bat-nha-tam-kinh",
    title: "Đọc Bát Nhã Tâm Kinh mỗi tối để buông nhẹ âu lo trước khi ngủ",
    category: "chanh_niem",
    categoryLabel: "Chánh niệm đời sống",
    publishedAt: "18/11/2026",
    readMinutes: 3,
    image: "/images/ommani/img-9.jpg",
    excerpt:
      "Chỉ 260 chữ cô đọng, Bát Nhã Tâm Kinh mở ra cái nhìn thấu suốt về tính không và sự vô ngại của tâm.",
    sourceLabel: "Góc Đọc Kinh",
    paragraphs: [
      "Câu kinh 'Tâm vô quái ngại, vô quái ngại cố, vô hữu khủng bố' là điểm tựa tinh thần vững chãi cho biết bao thế hệ người học Phật khi đối diện với lo âu, mất mát.",
      "Hãy thử bật chế độ Tập trung (Focus Mode) ở trang Đọc Kinh, chỉnh cỡ chữ vừa mắt và đọc chậm rãi 1 biến trước giờ nghỉ ngơi để cảm nhận sự nhẹ nhõm lan tỏa.",
    ],
  },
];
