-- More TOEIC business vocabulary: HR, marketing, manufacturing and logistics, restaurants and events.
-- Meanings, IPA (US) and example sentences are original. Additive only: new topics + new words.

INSERT INTO vocab_topic (name, level, sort_order) VALUES ('Nhân sự & Tuyển dụng', 2, 5);
SET @t0 = (SELECT id FROM vocab_topic WHERE name = 'Nhân sự & Tuyển dụng');

INSERT INTO vocab_word (topic_id, word, ipa, pos, meaning_vi, example_en, example_vi, level, toeic_part) VALUES
    (@t0, 'staffing', '/ˈstæf.ɪŋ/', 'noun', 'việc bố trí nhân sự', 'Adequate staffing is essential during the busy season.', 'Việc bố trí đủ nhân sự là điều cần thiết trong mùa cao điểm.', 2, 7),
    (@t0, 'applicant', '/ˈæp.lɪ.kənt/', 'noun', 'ứng viên nộp đơn', 'Every applicant must attach a copy of a valid ID.', 'Mọi ứng viên phải đính kèm bản sao giấy tờ tùy thân còn hiệu lực.', 1, 7),
    (@t0, 'candidate', '/ˈkæn.dɪ.dət/', 'noun', 'ứng viên được cân nhắc', 'The strongest candidate will be invited for a second interview.', 'Ứng viên mạnh nhất sẽ được mời phỏng vấn vòng hai.', 1, 7),
    (@t0, 'vacancy', '/ˈveɪ.kən.si/', 'noun', 'vị trí còn trống', 'There is a vacancy in the accounting department.', 'Phòng kế toán đang có một vị trí còn trống.', 2, 7),
    (@t0, 'qualification', '/ˌkwɑː.lə.fəˈkeɪ.ʃən/', 'noun', 'trình độ, bằng cấp', 'A teaching qualification is required for this position.', 'Vị trí này yêu cầu chứng chỉ giảng dạy.', 2, 7),
    (@t0, 'probation', '/proʊˈbeɪ.ʃən/', 'noun', 'thời gian thử việc', 'New employees serve a three-month probation period.', 'Nhân viên mới có ba tháng thử việc.', 2, 7),
    (@t0, 'transfer', '/trænsˈfɝː/', 'verb', 'điều chuyển', 'She asked to transfer to the Seoul office.', 'Cô ấy xin chuyển sang văn phòng Seoul.', 1, 5),
    (@t0, 'promotion', '/prəˈmoʊ.ʃən/', 'noun', 'sự thăng chức', 'His promotion took effect at the start of the month.', 'Việc thăng chức của anh ấy có hiệu lực từ đầu tháng.', 1, 5),
    (@t0, 'resign', '/rɪˈzaɪn/', 'verb', 'từ chức, xin nghỉ việc', 'The director resigned to start her own consulting firm.', 'Giám đốc đã từ chức để mở công ty tư vấn riêng.', 2, 5),
    (@t0, 'resignation', '/ˌrez.ɪɡˈneɪ.ʃən/', 'noun', 'đơn xin thôi việc', 'Please submit your resignation letter two weeks in advance.', 'Vui lòng nộp thư xin thôi việc trước hai tuần.', 2, 7),
    (@t0, 'retire', '/rɪˈtaɪr/', 'verb', 'nghỉ hưu', 'Mr. Park will retire at the end of December.', 'Ông Park sẽ nghỉ hưu vào cuối tháng Mười Hai.', 1, 5),
    (@t0, 'retirement', '/rɪˈtaɪr.mənt/', 'noun', 'sự nghỉ hưu', 'A farewell party for his retirement is scheduled for Friday.', 'Tiệc chia tay nhân dịp ông nghỉ hưu được lên lịch vào thứ Sáu.', 1, 7),
    (@t0, 'payroll', '/ˈpeɪ.roʊl/', 'noun', 'bảng lương', 'The payroll department processes salaries on the 25th.', 'Phòng lương xử lý tiền lương vào ngày 25.', 2, 7),
    (@t0, 'overtime', '/ˈoʊ.vɚ.taɪm/', 'noun', 'giờ làm thêm', 'Employees are paid extra for overtime on weekends.', 'Nhân viên được trả thêm tiền khi làm thêm giờ vào cuối tuần.', 1, 7),
    (@t0, 'personnel', '/ˌpɝː.sənˈel/', 'noun', 'nhân sự, toàn bộ nhân viên', 'Only authorized personnel may enter the laboratory.', 'Chỉ nhân viên được cấp phép mới được vào phòng thí nghiệm.', 2, 7),
    (@t0, 'mentor', '/ˈmen.tɔːr/', 'noun', 'người hướng dẫn', 'Each intern is paired with an experienced mentor.', 'Mỗi thực tập sinh được ghép với một người hướng dẫn giàu kinh nghiệm.', 1, 7),
    (@t0, 'orientation', '/ˌɔːr.i.enˈteɪ.ʃən/', 'noun', 'buổi hướng dẫn nhân viên mới', 'The orientation for new hires begins at 9:00 A.M.', 'Buổi hướng dẫn cho nhân viên mới bắt đầu lúc 9 giờ sáng.', 1, 7),
    (@t0, 'reference', '/ˈref.ɚ.əns/', 'noun', 'thư giới thiệu, người giới thiệu', 'Two professional references are required with the application.', 'Hồ sơ cần kèm hai thư giới thiệu nghề nghiệp.', 2, 7),
    (@t0, 'appoint', '/əˈpɔɪnt/', 'verb', 'bổ nhiệm', 'The board appointed a new chief financial officer.', 'Hội đồng quản trị đã bổ nhiệm giám đốc tài chính mới.', 2, 5),
    (@t0, 'dismiss', '/dɪsˈmɪs/', 'verb', 'sa thải', 'The employee was dismissed for repeated absence.', 'Nhân viên bị sa thải vì thường xuyên vắng mặt.', 2, 5),
    (@t0, 'evaluation', '/ɪˌvæl.juˈeɪ.ʃən/', 'noun', 'sự đánh giá', 'Annual performance evaluations are held in January.', 'Đánh giá hiệu suất hằng năm được tổ chức vào tháng Một.', 1, 7),
    (@t0, 'incentive', '/ɪnˈsen.tɪv/', 'noun', 'khoản thưởng khuyến khích', 'The company offers a bonus incentive for meeting sales targets.', 'Công ty thưởng khuyến khích cho nhân viên đạt chỉ tiêu doanh số.', 2, 7),
    (@t0, 'internship', '/ˈɪn.tɝːn.ʃɪp/', 'noun', 'kỳ thực tập', 'She completed a summer internship at a marketing agency.', 'Cô ấy đã hoàn thành kỳ thực tập hè tại một công ty tiếp thị.', 1, 7),
    (@t0, 'relocate', '/ˌriː.loʊˈkeɪt/', 'verb', 'chuyển địa điểm làm việc', 'Several employees agreed to relocate to the new branch.', 'Một số nhân viên đồng ý chuyển sang chi nhánh mới.', 2, 5),
    (@t0, 'compensation', '/ˌkɑːm.penˈseɪ.ʃən/', 'noun', 'lương thưởng, tiền bồi thường', 'The compensation package includes health insurance.', 'Gói lương thưởng bao gồm bảo hiểm y tế.', 2, 7);

INSERT INTO vocab_topic (name, level, sort_order) VALUES ('Marketing & Quảng cáo', 2, 6);
SET @t1 = (SELECT id FROM vocab_topic WHERE name = 'Marketing & Quảng cáo');

INSERT INTO vocab_word (topic_id, word, ipa, pos, meaning_vi, example_en, example_vi, level, toeic_part) VALUES
    (@t1, 'campaign', '/kæmˈpeɪn/', 'noun', 'chiến dịch', 'The summer campaign increased online sales by twenty percent.', 'Chiến dịch mùa hè đã tăng doanh số trực tuyến thêm hai mươi phần trăm.', 1, 7),
    (@t1, 'advertisement', '/ˌæd.vɚˈtaɪz.mənt/', 'noun', 'quảng cáo', 'The advertisement will appear in the weekend edition.', 'Mẩu quảng cáo sẽ xuất hiện trên số báo cuối tuần.', 1, 7),
    (@t1, 'brand', '/brænd/', 'noun', 'thương hiệu', 'Customers trust this brand for its reliable service.', 'Khách hàng tin tưởng thương hiệu này vì dịch vụ đáng tin cậy.', 1, 5),
    (@t1, 'launch', '/lɔːntʃ/', 'verb', 'tung ra, ra mắt', 'The firm will launch its new mobile app next month.', 'Công ty sẽ ra mắt ứng dụng di động mới vào tháng sau.', 1, 5),
    (@t1, 'slogan', '/ˈsloʊ.ɡən/', 'noun', 'khẩu hiệu', 'Our new slogan is short and easy to remember.', 'Khẩu hiệu mới của chúng tôi ngắn gọn và dễ nhớ.', 2, 7),
    (@t1, 'publicity', '/pʌbˈlɪs.ə.ti/', 'noun', 'sự quảng bá, truyền thông', 'The festival received a great deal of publicity.', 'Lễ hội nhận được rất nhiều sự quảng bá.', 2, 7),
    (@t1, 'sponsor', '/ˈspɑːn.sɚ/', 'noun', 'nhà tài trợ', 'A local bank is the main sponsor of the marathon.', 'Một ngân hàng địa phương là nhà tài trợ chính của cuộc thi marathon.', 1, 7),
    (@t1, 'endorse', '/ɪnˈdɔːrs/', 'verb', 'ủng hộ, bảo chứng', 'A famous chef endorsed the new line of cookware.', 'Một đầu bếp nổi tiếng đã bảo chứng cho dòng dụng cụ nấu ăn mới.', 2, 5),
    (@t1, 'survey', '/ˈsɝː.veɪ/', 'noun', 'cuộc khảo sát', 'The survey shows that most customers prefer online ordering.', 'Khảo sát cho thấy đa số khách hàng thích đặt hàng trực tuyến.', 1, 7),
    (@t1, 'consumer', '/kənˈsuː.mɚ/', 'noun', 'người tiêu dùng', 'Consumer demand for electric cars keeps rising.', 'Nhu cầu của người tiêu dùng với xe điện tiếp tục tăng.', 1, 5),
    (@t1, 'competitor', '/kəmˈpet̬.ə.tɚ/', 'noun', 'đối thủ cạnh tranh', 'Our main competitor lowered its prices last week.', 'Đối thủ chính của chúng tôi đã giảm giá vào tuần trước.', 1, 7),
    (@t1, 'demographic', '/ˌdem.əˈɡræf.ɪk/', 'noun', 'nhóm nhân khẩu học', 'The ad is aimed at a younger demographic.', 'Quảng cáo nhắm đến nhóm khách hàng trẻ tuổi hơn.', 2, 7),
    (@t1, 'trend', '/trend/', 'noun', 'xu hướng', 'Market analysts expect this trend to continue.', 'Các nhà phân tích thị trường kỳ vọng xu hướng này sẽ tiếp tục.', 1, 7),
    (@t1, 'promotional', '/prəˈmoʊ.ʃən.əl/', 'adjective', 'mang tính khuyến mãi', 'Promotional items will be handed out at the entrance.', 'Quà khuyến mãi sẽ được phát ở lối vào.', 2, 7),
    (@t1, 'coupon', '/ˈkuː.pɑːn/', 'noun', 'phiếu giảm giá', 'Present this coupon at the counter to get a discount.', 'Xuất trình phiếu giảm giá này tại quầy để được giảm giá.', 1, 7),
    (@t1, 'testimonial', '/ˌtes.təˈmoʊ.ni.əl/', 'noun', 'lời chứng thực của khách hàng', 'The website features testimonials from satisfied clients.', 'Trang web đăng lời chứng thực của các khách hàng hài lòng.', 2, 7),
    (@t1, 'billboard', '/ˈbɪl.bɔːrd/', 'noun', 'biển quảng cáo ngoài trời', 'A huge billboard was placed beside the highway.', 'Một biển quảng cáo khổng lồ được đặt cạnh đường cao tốc.', 1, 7),
    (@t1, 'brochure', '/broʊˈʃʊr/', 'noun', 'sách giới thiệu', 'Please take a brochure about our travel packages.', 'Mời bạn lấy một cuốn giới thiệu về các gói du lịch của chúng tôi.', 1, 7),
    (@t1, 'flyer', '/ˈflaɪ.ɚ/', 'noun', 'tờ rơi quảng cáo', 'Volunteers handed out flyers outside the station.', 'Các tình nguyện viên phát tờ rơi bên ngoài nhà ga.', 1, 7),
    (@t1, 'catalog', '/ˈkæt̬.əl.ɑːɡ/', 'noun', 'danh mục sản phẩm', 'The spring catalog will be mailed to all members.', 'Danh mục sản phẩm mùa xuân sẽ được gửi đến mọi hội viên.', 1, 7),
    (@t1, 'strategy', '/ˈstræt̬.ə.dʒi/', 'noun', 'chiến lược', 'The team revised its marketing strategy for the new market.', 'Nhóm đã điều chỉnh chiến lược tiếp thị cho thị trường mới.', 1, 7),
    (@t1, 'exposure', '/ɪkˈspoʊ.ʒɚ/', 'noun', 'mức độ tiếp cận công chúng', 'The partnership gave the startup valuable exposure.', 'Sự hợp tác mang lại cho công ty khởi nghiệp độ nhận diện quý giá.', 2, 7),
    (@t1, 'loyalty', '/ˈlɔɪ.əl.ti/', 'noun', 'sự trung thành', 'The rewards program builds customer loyalty.', 'Chương trình tích điểm xây dựng lòng trung thành của khách hàng.', 2, 7),
    (@t1, 'subscribe', '/səbˈskraɪb/', 'verb', 'đăng ký dài hạn', 'Readers can subscribe to the newsletter for free.', 'Độc giả có thể đăng ký nhận bản tin miễn phí.', 1, 5),
    (@t1, 'outreach', '/ˈaʊt.riːtʃ/', 'noun', 'hoạt động tiếp cận cộng đồng', 'The community outreach program reached five hundred families.', 'Chương trình tiếp cận cộng đồng đã đến với năm trăm hộ gia đình.', 2, 7);

INSERT INTO vocab_topic (name, level, sort_order) VALUES ('Sản xuất & Kho vận', 2, 7);
SET @t2 = (SELECT id FROM vocab_topic WHERE name = 'Sản xuất & Kho vận');

INSERT INTO vocab_word (topic_id, word, ipa, pos, meaning_vi, example_en, example_vi, level, toeic_part) VALUES
    (@t2, 'manufacture', '/ˌmæn.jəˈfæk.tʃɚ/', 'verb', 'sản xuất', 'The plant manufactures parts for electric vehicles.', 'Nhà máy sản xuất linh kiện cho xe điện.', 1, 5),
    (@t2, 'prototype', '/ˈproʊ.t̬ə.taɪp/', 'noun', 'bản mẫu', 'The engineers tested the prototype for six weeks.', 'Các kỹ sư thử nghiệm bản mẫu trong sáu tuần.', 2, 7),
    (@t2, 'inventory', '/ˈɪn.vən.tɔːr.i/', 'noun', 'hàng tồn kho', 'We take inventory of all supplies at the end of each quarter.', 'Chúng tôi kiểm kê mọi vật tư vào cuối mỗi quý.', 1, 7),
    (@t2, 'shipment', '/ˈʃɪp.mənt/', 'noun', 'lô hàng', 'The shipment will arrive at the port on Tuesday.', 'Lô hàng sẽ đến cảng vào thứ Ba.', 1, 7),
    (@t2, 'warehouse', '/ˈwer.haʊs/', 'noun', 'nhà kho', 'The goods are stored in a warehouse near the airport.', 'Hàng hóa được lưu trữ trong một nhà kho gần sân bay.', 1, 4),
    (@t2, 'supplier', '/səˈplaɪ.ɚ/', 'noun', 'nhà cung cấp', 'We switched to a cheaper supplier of raw materials.', 'Chúng tôi chuyển sang nhà cung cấp nguyên liệu rẻ hơn.', 1, 7),
    (@t2, 'distribute', '/dɪˈstrɪb.juːt/', 'verb', 'phân phối', 'The company distributes its products to forty countries.', 'Công ty phân phối sản phẩm đến bốn mươi quốc gia.', 1, 5),
    (@t2, 'freight', '/freɪt/', 'noun', 'hàng vận chuyển, cước vận tải', 'Air freight is faster but more expensive than sea freight.', 'Vận tải hàng không nhanh hơn nhưng đắt hơn đường biển.', 2, 7),
    (@t2, 'cargo', '/ˈkɑːr.ɡoʊ/', 'noun', 'hàng hóa trên tàu, máy bay', 'The cargo was loaded onto the ship before noon.', 'Hàng hóa được chất lên tàu trước buổi trưa.', 2, 4),
    (@t2, 'carrier', '/ˈker.i.ɚ/', 'noun', 'hãng vận chuyển', 'Please choose a carrier that offers tracking.', 'Vui lòng chọn hãng vận chuyển có theo dõi đơn hàng.', 2, 7),
    (@t2, 'defect', '/ˈdiː.fekt/', 'noun', 'lỗi, khuyết điểm', 'Any product with a defect can be returned within thirty days.', 'Mọi sản phẩm bị lỗi đều có thể trả lại trong vòng ba mươi ngày.', 2, 7),
    (@t2, 'inspection', '/ɪnˈspek.ʃən/', 'noun', 'sự kiểm tra', 'The safety inspection is scheduled for next Monday.', 'Đợt kiểm tra an toàn được lên lịch vào thứ Hai tới.', 1, 7),
    (@t2, 'machinery', '/məˈʃiː.nɚ.i/', 'noun', 'máy móc', 'The factory invested in new machinery last year.', 'Nhà máy đã đầu tư máy móc mới vào năm ngoái.', 2, 7),
    (@t2, 'equipment', '/ɪˈkwɪp.mənt/', 'noun', 'thiết bị', 'All safety equipment must be checked before use.', 'Mọi thiết bị an toàn phải được kiểm tra trước khi dùng.', 1, 7),
    (@t2, 'capacity', '/kəˈpæs.ə.t̬i/', 'noun', 'công suất, sức chứa', 'The plant is running at full capacity.', 'Nhà máy đang hoạt động hết công suất.', 2, 7),
    (@t2, 'output', '/ˈaʊt.pʊt/', 'noun', 'sản lượng', 'Daily output rose after the new machines were installed.', 'Sản lượng hằng ngày tăng sau khi lắp máy mới.', 2, 7),
    (@t2, 'packaging', '/ˈpæk.ɪ.dʒɪŋ/', 'noun', 'bao bì, việc đóng gói', 'The new packaging is made from recycled paper.', 'Bao bì mới được làm từ giấy tái chế.', 1, 7),
    (@t2, 'dispatch', '/dɪˈspætʃ/', 'verb', 'gửi đi', 'Orders placed before noon are dispatched the same day.', 'Đơn đặt trước buổi trưa được gửi đi trong cùng ngày.', 2, 5),
    (@t2, 'backorder', '/ˈbæk.ɔːr.dɚ/', 'noun', 'đơn hàng chờ hàng về', 'The item is on backorder until early March.', 'Mặt hàng này chờ hàng về đến đầu tháng Ba.', 2, 7),
    (@t2, 'customs', '/ˈkʌs.təmz/', 'noun', 'hải quan', 'The parcel was held at customs for two days.', 'Kiện hàng bị giữ ở hải quan hai ngày.', 2, 7),
    (@t2, 'tariff', '/ˈter.ɪf/', 'noun', 'thuế quan', 'A new tariff was placed on imported steel.', 'Một mức thuế quan mới được áp lên thép nhập khẩu.', 2, 7),
    (@t2, 'fragile', '/ˈfrædʒ.əl/', 'adjective', 'dễ vỡ', 'Mark the box as fragile before sending it.', 'Hãy đánh dấu hộp là hàng dễ vỡ trước khi gửi.', 1, 7),
    (@t2, 'bulk', '/bʌlk/', 'noun', 'số lượng lớn', 'Buying in bulk lowers the cost of each unit.', 'Mua số lượng lớn giúp giảm giá mỗi đơn vị.', 2, 7),
    (@t2, 'perishable', '/ˈper.ɪ.ʃə.bəl/', 'adjective', 'dễ hư hỏng', 'Perishable goods must be delivered within one day.', 'Hàng dễ hư hỏng phải được giao trong vòng một ngày.', 2, 7),
    (@t2, 'replenish', '/rɪˈplen.ɪʃ/', 'verb', 'bổ sung lại hàng', 'Staff replenish the shelves every morning.', 'Nhân viên bổ sung hàng lên kệ mỗi sáng.', 2, 5);

INSERT INTO vocab_topic (name, level, sort_order) VALUES ('Nhà hàng & Sự kiện', 1, 8);
SET @t3 = (SELECT id FROM vocab_topic WHERE name = 'Nhà hàng & Sự kiện');

INSERT INTO vocab_word (topic_id, word, ipa, pos, meaning_vi, example_en, example_vi, level, toeic_part) VALUES
    (@t3, 'cancellation', '/ˌkæn.səˈleɪ.ʃən/', 'noun', 'sự hủy', 'Cancellations must be made at least a day before the event.', 'Việc hủy phải được báo ít nhất một ngày trước sự kiện.', 1, 7),
    (@t3, 'appetizer', '/ˈæp.ə.taɪ.zɚ/', 'noun', 'món khai vị', 'The appetizer comes with a small salad.', 'Món khai vị đi kèm một phần salad nhỏ.', 1, 3),
    (@t3, 'dessert', '/dɪˈzɝːt/', 'noun', 'món tráng miệng', 'Would you like to see the dessert menu?', 'Quý khách có muốn xem thực đơn tráng miệng không?', 1, 3),
    (@t3, 'beverage', '/ˈbev.rɪdʒ/', 'noun', 'đồ uống', 'Complimentary beverages are served during the break.', 'Đồ uống miễn phí được phục vụ trong giờ nghỉ.', 1, 4),
    (@t3, 'catering', '/ˈkeɪ.t̬ɚ.ɪŋ/', 'noun', 'dịch vụ ăn uống', 'The catering for the conference was arranged by a local firm.', 'Dịch vụ ăn uống cho hội nghị do một công ty địa phương đảm nhận.', 2, 7),
    (@t3, 'banquet', '/ˈbæŋ.kwɪt/', 'noun', 'tiệc lớn', 'The annual banquet will be held at the Grand Hotel.', 'Tiệc thường niên sẽ được tổ chức tại khách sạn Grand.', 2, 4),
    (@t3, 'venue', '/ˈven.juː/', 'noun', 'địa điểm tổ chức', 'The venue can seat three hundred people.', 'Địa điểm này có thể chứa ba trăm chỗ ngồi.', 2, 7),
    (@t3, 'invitation', '/ˌɪn.vɪˈteɪ.ʃən/', 'noun', 'lời mời, thiệp mời', 'Invitations were sent to all clients last week.', 'Thiệp mời đã được gửi đến mọi khách hàng vào tuần trước.', 1, 7),
    (@t3, 'host', '/hoʊst/', 'verb', 'tổ chức, chủ trì', 'Our company will host the trade show this fall.', 'Công ty chúng tôi sẽ tổ chức hội chợ thương mại vào mùa thu này.', 1, 5),
    (@t3, 'gratuity', '/ɡrəˈtuː.ə.t̬i/', 'noun', 'tiền boa', 'A fifteen percent gratuity is added for large groups.', 'Tiền boa mười lăm phần trăm được cộng thêm cho nhóm đông người.', 2, 7),
    (@t3, 'vegetarian', '/ˌvedʒ.əˈter.i.ən/', 'adjective', 'chay', 'The restaurant offers several vegetarian dishes.', 'Nhà hàng có nhiều món chay.', 1, 3),
    (@t3, 'ingredient', '/ɪnˈɡriː.di.ənt/', 'noun', 'nguyên liệu', 'All ingredients are bought from local farms.', 'Mọi nguyên liệu đều được mua từ các nông trại địa phương.', 1, 7),
    (@t3, 'recipe', '/ˈres.ə.pi/', 'noun', 'công thức nấu ăn', 'The chef refused to share the recipe.', 'Đầu bếp từ chối chia sẻ công thức.', 1, 3),
    (@t3, 'cuisine', '/kwɪˈziːn/', 'noun', 'ẩm thực', 'The hotel is known for its fine local cuisine.', 'Khách sạn nổi tiếng với ẩm thực địa phương tinh tế.', 2, 7),
    (@t3, 'buffet', '/bəˈfeɪ/', 'noun', 'tiệc buffet', 'Breakfast is served as a buffet from six to ten.', 'Bữa sáng được phục vụ dạng buffet từ sáu đến mười giờ.', 1, 4),
    (@t3, 'refreshments', '/rɪˈfreʃ.mənts/', 'noun', 'đồ ăn nhẹ và nước uống', 'Light refreshments will be provided after the talk.', 'Đồ ăn nhẹ và nước uống sẽ được phục vụ sau buổi nói chuyện.', 1, 4),
    (@t3, 'ceremony', '/ˈser.ə.moʊ.ni/', 'noun', 'buổi lễ', 'The awards ceremony starts at six in the evening.', 'Lễ trao giải bắt đầu lúc sáu giờ tối.', 1, 4),
    (@t3, 'keynote', '/ˈkiː.noʊt/', 'noun', 'bài phát biểu chính', 'The keynote speech opened the conference.', 'Bài phát biểu chính đã mở màn hội nghị.', 2, 4),
    (@t3, 'registration', '/ˌredʒ.ɪˈstreɪ.ʃən/', 'noun', 'sự đăng ký', 'Online registration closes on Friday.', 'Đăng ký trực tuyến đóng vào thứ Sáu.', 1, 7),
    (@t3, 'decorate', '/ˈdek.ə.reɪt/', 'verb', 'trang trí', 'Volunteers will decorate the hall for the party.', 'Các tình nguyện viên sẽ trang trí hội trường cho bữa tiệc.', 1, 3),
    (@t3, 'seating', '/ˈsiː.t̬ɪŋ/', 'noun', 'chỗ ngồi', 'Outdoor seating is available during summer.', 'Có chỗ ngồi ngoài trời vào mùa hè.', 1, 3),
    (@t3, 'complimentary', '/ˌkɑːm.pləˈmen.t̬ɚ.i/', 'adjective', 'miễn phí, tặng kèm', 'Guests receive a complimentary breakfast.', 'Khách được tặng bữa sáng miễn phí.', 2, 7),
    (@t3, 'dietary', '/ˈdaɪ.ə.ter.i/', 'adjective', 'thuộc chế độ ăn uống', 'Please let us know about any dietary restrictions.', 'Vui lòng cho chúng tôi biết nếu có hạn chế về ăn uống.', 2, 7),
    (@t3, 'caterer', '/ˈkeɪ.t̬ɚ.ɚ/', 'noun', 'đơn vị cung cấp suất ăn', 'The caterer delivered the lunch boxes on time.', 'Đơn vị cung cấp suất ăn đã giao hộp cơm đúng giờ.', 2, 7),
    (@t3, 'menu', '/ˈmen.juː/', 'noun', 'thực đơn', 'The menu changes every season.', 'Thực đơn thay đổi theo mùa.', 1, 3);
