-- Sample data for local runs. Example sentences are original.
INSERT INTO vocab_topic (name, level, sort_order) VALUES
    ('Văn phòng & Công việc', 1, 1),
    ('Du lịch & Công tác', 1, 2),
    ('Tài chính & Mua bán', 2, 3);

SET @office = (SELECT id FROM vocab_topic WHERE name = 'Văn phòng & Công việc');
SET @travel = (SELECT id FROM vocab_topic WHERE name = 'Du lịch & Công tác');
SET @finance = (SELECT id FROM vocab_topic WHERE name = 'Tài chính & Mua bán');

INSERT INTO vocab_word (topic_id, word, ipa, pos, meaning_vi, example_en, example_vi, level, toeic_part) VALUES
    (@office, 'schedule', '/ˈskedʒ.uːl/', 'noun', 'lịch trình', 'Please check the schedule before you book the meeting room.', 'Vui lòng xem lịch trước khi đặt phòng họp.', 1, 5),
    (@office, 'deadline', '/ˈded.laɪn/', 'noun', 'hạn chót', 'The deadline for the sales report is Friday noon.', 'Hạn chót nộp báo cáo doanh số là trưa thứ Sáu.', 1, 5),
    (@office, 'colleague', '/ˈkɑː.liːɡ/', 'noun', 'đồng nghiệp', 'A colleague from the design team will join us today.', 'Một đồng nghiệp bên nhóm thiết kế sẽ tham gia cùng chúng ta hôm nay.', 1, 7),
    (@office, 'submit', '/səbˈmɪt/', 'verb', 'nộp, đệ trình', 'Applicants must submit the form by email.', 'Ứng viên phải nộp mẫu đơn qua email.', 1, 5),
    (@office, 'approve', '/əˈpruːv/', 'verb', 'phê duyệt', 'The manager approved the new training plan.', 'Quản lý đã phê duyệt kế hoạch đào tạo mới.', 1, 5),
    (@office, 'assign', '/əˈsaɪn/', 'verb', 'giao, phân công', 'Each intern is assigned to a senior mentor.', 'Mỗi thực tập sinh được phân công cho một người hướng dẫn.', 2, 7),
    (@office, 'conference', '/ˈkɑːn.fɚ.əns/', 'noun', 'hội nghị', 'The annual conference will be held in Da Nang.', 'Hội nghị thường niên sẽ được tổ chức tại Đà Nẵng.', 1, 4),
    (@office, 'supervisor', '/ˈsuː.pɚ.vaɪ.zɚ/', 'noun', 'người giám sát', 'Report any equipment problems to your supervisor.', 'Hãy báo mọi sự cố thiết bị cho người giám sát của bạn.', 1, 3),
    (@office, 'postpone', '/poʊstˈpoʊn/', 'verb', 'hoãn lại', 'The workshop was postponed until next month.', 'Buổi hội thảo đã được hoãn sang tháng sau.', 2, 5),
    (@office, 'agenda', '/əˈdʒen.də/', 'noun', 'chương trình nghị sự', 'The budget review is the first item on the agenda.', 'Rà soát ngân sách là mục đầu tiên trong chương trình họp.', 2, 7),
    (@travel, 'itinerary', '/aɪˈtɪn.ə.rer.i/', 'noun', 'lịch trình chuyến đi', 'Your travel itinerary has been sent to your inbox.', 'Lịch trình chuyến đi đã được gửi vào hộp thư của bạn.', 2, 7),
    (@travel, 'reservation', '/ˌrez.ɚˈveɪ.ʃən/', 'noun', 'sự đặt chỗ', 'I would like to change my hotel reservation.', 'Tôi muốn thay đổi việc đặt phòng khách sạn.', 1, 2),
    (@travel, 'departure', '/dɪˈpɑːr.tʃɚ/', 'noun', 'sự khởi hành', 'Please arrive two hours before departure.', 'Vui lòng có mặt hai tiếng trước giờ khởi hành.', 1, 4),
    (@travel, 'boarding pass', '/ˈbɔːr.dɪŋ ˌpæs/', 'noun', 'thẻ lên máy bay', 'Show your boarding pass at the gate.', 'Xuất trình thẻ lên máy bay tại cửa ra.', 1, 1),
    (@travel, 'luggage', '/ˈlʌɡ.ɪdʒ/', 'noun', 'hành lý', 'Passengers may bring one piece of carry-on luggage.', 'Hành khách được mang một kiện hành lý xách tay.', 1, 1),
    (@travel, 'delay', '/dɪˈleɪ/', 'noun', 'sự chậm trễ', 'Heavy rain caused a short delay at the airport.', 'Mưa lớn gây chậm trễ một chút tại sân bay.', 1, 4),
    (@travel, 'accommodation', '/əˌkɑː.məˈdeɪ.ʃən/', 'noun', 'chỗ ở', 'The company will cover accommodation for the trip.', 'Công ty sẽ chi trả chỗ ở cho chuyến đi.', 2, 7),
    (@travel, 'destination', '/ˌdes.təˈneɪ.ʃən/', 'noun', 'điểm đến', 'Hoi An is a popular destination for tourists.', 'Hội An là điểm đến được nhiều du khách yêu thích.', 1, 3),
    (@travel, 'reimburse', '/ˌriː.ɪmˈbɝːs/', 'verb', 'hoàn trả (chi phí)', 'Keep your receipts so we can reimburse you.', 'Hãy giữ hóa đơn để chúng tôi hoàn trả chi phí cho bạn.', 2, 6),
    (@travel, 'fare', '/fer/', 'noun', 'giá vé', 'The train fare has gone up this year.', 'Giá vé tàu đã tăng trong năm nay.', 1, 2),
    (@finance, 'invoice', '/ˈɪn.vɔɪs/', 'noun', 'hóa đơn', 'The invoice must be paid within thirty days.', 'Hóa đơn phải được thanh toán trong vòng ba mươi ngày.', 2, 6),
    (@finance, 'budget', '/ˈbʌdʒ.ɪt/', 'noun', 'ngân sách', 'The project stayed within its budget.', 'Dự án đã nằm trong phạm vi ngân sách.', 1, 5),
    (@finance, 'revenue', '/ˈrev.ə.nuː/', 'noun', 'doanh thu', 'Online sales now make up half of our revenue.', 'Doanh số trực tuyến nay chiếm một nửa doanh thu của chúng tôi.', 2, 7),
    (@finance, 'refund', '/ˈriː.fʌnd/', 'noun', 'khoản hoàn tiền', 'Customers can request a refund within a week.', 'Khách hàng có thể yêu cầu hoàn tiền trong vòng một tuần.', 1, 3),
    (@finance, 'discount', '/ˈdɪs.kaʊnt/', 'noun', 'sự giảm giá', 'Members receive a ten percent discount.', 'Thành viên được giảm giá mười phần trăm.', 1, 4),
    (@finance, 'estimate', '/ˈes.tə.mət/', 'noun', 'bản ước tính', 'The contractor sent us a cost estimate.', 'Nhà thầu đã gửi cho chúng tôi bản ước tính chi phí.', 2, 6),
    (@finance, 'purchase', '/ˈpɝː.tʃəs/', 'verb', 'mua', 'You can purchase tickets at the front desk.', 'Bạn có thể mua vé tại quầy lễ tân.', 1, 5),
    (@finance, 'expense', '/ɪkˈspens/', 'noun', 'chi phí', 'Travel expenses are listed in a separate report.', 'Chi phí đi lại được liệt kê trong một báo cáo riêng.', 2, 7),
    (@finance, 'warranty', '/ˈwɔːr.ən.ti/', 'noun', 'chế độ bảo hành', 'The printer comes with a two-year warranty.', 'Máy in có chế độ bảo hành hai năm.', 2, 4),
    (@finance, 'quarterly', '/ˈkwɔːr.t̬ɚ.li/', 'adjective', 'hằng quý', 'The quarterly results will be announced on Monday.', 'Kết quả hằng quý sẽ được công bố vào thứ Hai.', 2, 7);
