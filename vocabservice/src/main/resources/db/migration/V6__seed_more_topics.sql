-- Second batch of TOEIC vocabulary: banking and insurance, health, real estate and construction, IT, contracts and legal, airport and hotel.
-- Meanings, IPA (US) and example sentences are original. Additive only: new topics + new words.

INSERT INTO vocab_topic (name, level, sort_order) VALUES ('Ngân hàng & Bảo hiểm', 2, 9);
SET @t0 = (SELECT id FROM vocab_topic WHERE name = 'Ngân hàng & Bảo hiểm');

INSERT INTO vocab_word (topic_id, word, ipa, pos, meaning_vi, example_en, example_vi, level, toeic_part) VALUES
    (@t0, 'deposit', '/dɪˈpɑː.zɪt/', 'noun', 'tiền gửi', 'She made a deposit into her savings account.', 'Cô ấy đã gửi một khoản tiền vào tài khoản tiết kiệm.', 1, 7),
    (@t0, 'withdraw', '/wɪðˈdrɔː/', 'verb', 'rút tiền', 'You can withdraw cash at any branch.', 'Bạn có thể rút tiền mặt tại bất kỳ chi nhánh nào.', 1, 5),
    (@t0, 'balance', '/ˈbæl.əns/', 'noun', 'số dư', 'Please check your account balance online.', 'Vui lòng kiểm tra số dư tài khoản trực tuyến.', 1, 7),
    (@t0, 'interest', '/ˈɪn.trəst/', 'noun', 'tiền lãi', 'The interest on the loan is paid monthly.', 'Tiền lãi của khoản vay được trả hằng tháng.', 1, 7),
    (@t0, 'mortgage', '/ˈmɔːr.ɡɪdʒ/', 'noun', 'khoản vay thế chấp', 'They took out a mortgage to buy the house.', 'Họ vay thế chấp để mua căn nhà.', 2, 7),
    (@t0, 'loan', '/loʊn/', 'noun', 'khoản vay', 'The bank approved her small business loan.', 'Ngân hàng đã duyệt khoản vay kinh doanh nhỏ của cô ấy.', 1, 7),
    (@t0, 'premium', '/ˈpriː.mi.əm/', 'noun', 'phí bảo hiểm', 'The monthly premium rises with the level of coverage.', 'Phí bảo hiểm hằng tháng tăng theo mức bảo hiểm.', 2, 7),
    (@t0, 'claim', '/kleɪm/', 'noun', 'yêu cầu bồi thường', 'File your claim within thirty days of the accident.', 'Hãy nộp yêu cầu bồi thường trong vòng ba mươi ngày sau tai nạn.', 2, 7),
    (@t0, 'coverage', '/ˈkʌv.ɚ.ɪdʒ/', 'noun', 'phạm vi bảo hiểm', 'This plan includes full coverage for travel abroad.', 'Gói này bao gồm bảo hiểm đầy đủ khi đi nước ngoài.', 2, 7),
    (@t0, 'policy', '/ˈpɑː.lə.si/', 'noun', 'hợp đồng bảo hiểm, chính sách', 'Your policy expires at the end of the month.', 'Hợp đồng bảo hiểm của bạn hết hạn vào cuối tháng.', 1, 7),
    (@t0, 'beneficiary', '/ˌben.əˈfɪʃ.i.er.i/', 'noun', 'người thụ hưởng', 'She named her sister as the beneficiary.', 'Cô ấy chỉ định em gái làm người thụ hưởng.', 2, 7),
    (@t0, 'overdraft', '/ˈoʊ.vɚ.dræft/', 'noun', 'khoản thấu chi', 'An overdraft fee applies when the balance is negative.', 'Phí thấu chi được tính khi số dư âm.', 2, 7),
    (@t0, 'transaction', '/trænˈzæk.ʃən/', 'noun', 'giao dịch', 'Each transaction is recorded on your monthly statement.', 'Mỗi giao dịch được ghi trong sao kê hằng tháng của bạn.', 1, 7),
    (@t0, 'statement', '/ˈsteɪt.mənt/', 'noun', 'bản sao kê', 'The bank mails a statement at the end of each month.', 'Ngân hàng gửi sao kê vào cuối mỗi tháng.', 1, 7),
    (@t0, 'collateral', '/kəˈlæt̬.ɚ.əl/', 'noun', 'tài sản thế chấp', 'The loan requires collateral worth fifty thousand dollars.', 'Khoản vay yêu cầu tài sản thế chấp trị giá năm mươi nghìn đô la.', 2, 7),
    (@t0, 'installment', '/ɪnˈstɔːl.mənt/', 'noun', 'đợt trả góp', 'You may pay in six monthly installments.', 'Bạn có thể trả góp thành sáu đợt hằng tháng.', 2, 7),
    (@t0, 'creditor', '/ˈkred.ɪ.t̬ɚ/', 'noun', 'chủ nợ', 'The company settled its debt with the creditor.', 'Công ty đã tất toán khoản nợ với chủ nợ.', 2, 7),
    (@t0, 'debt', '/det/', 'noun', 'khoản nợ', 'The firm reduced its debt by half last year.', 'Công ty đã giảm một nửa khoản nợ vào năm ngoái.', 1, 7),
    (@t0, 'mature', '/məˈtʃʊr/', 'verb', 'đáo hạn', 'The bond will mature in five years.', 'Trái phiếu sẽ đáo hạn sau năm năm.', 2, 5),
    (@t0, 'invest', '/ɪnˈvest/', 'verb', 'đầu tư', 'Many residents invest in the local real estate market.', 'Nhiều cư dân đầu tư vào thị trường bất động sản địa phương.', 1, 5),
    (@t0, 'portfolio', '/pɔːrtˈfoʊ.li.oʊ/', 'noun', 'danh mục đầu tư', 'Her portfolio includes stocks and government bonds.', 'Danh mục đầu tư của cô ấy gồm cổ phiếu và trái phiếu chính phủ.', 2, 7),
    (@t0, 'dividend', '/ˈdɪv.ə.dend/', 'noun', 'cổ tức', 'Shareholders will receive a dividend in June.', 'Cổ đông sẽ nhận cổ tức vào tháng Sáu.', 2, 7),
    (@t0, 'audit', '/ˈɑː.dɪt/', 'noun', 'cuộc kiểm toán', 'An outside firm will conduct the annual audit.', 'Một công ty bên ngoài sẽ thực hiện cuộc kiểm toán hằng năm.', 2, 7),
    (@t0, 'fraud', '/frɑːd/', 'noun', 'hành vi gian lận', 'The bank detected fraud on several accounts.', 'Ngân hàng phát hiện gian lận trên một số tài khoản.', 2, 7),
    (@t0, 'remittance', '/rɪˈmɪt.əns/', 'noun', 'khoản chuyển tiền', 'The remittance arrived in her account on Monday.', 'Khoản chuyển tiền đã vào tài khoản cô ấy vào thứ Hai.', 2, 7);

INSERT INTO vocab_topic (name, level, sort_order) VALUES ('Y tế & Sức khỏe', 1, 10);
SET @t1 = (SELECT id FROM vocab_topic WHERE name = 'Y tế & Sức khỏe');

INSERT INTO vocab_word (topic_id, word, ipa, pos, meaning_vi, example_en, example_vi, level, toeic_part) VALUES
    (@t1, 'prescription', '/prɪˈskrɪp.ʃən/', 'noun', 'đơn thuốc', 'The doctor wrote a prescription for the antibiotic.', 'Bác sĩ kê đơn thuốc kháng sinh.', 1, 7),
    (@t1, 'pharmacy', '/ˈfɑːr.mə.si/', 'noun', 'hiệu thuốc', 'The pharmacy is open until ten at night.', 'Hiệu thuốc mở cửa đến mười giờ tối.', 1, 3),
    (@t1, 'symptom', '/ˈsɪmp.təm/', 'noun', 'triệu chứng', 'Fever is a common symptom of the flu.', 'Sốt là triệu chứng phổ biến của bệnh cúm.', 1, 7),
    (@t1, 'appointment', '/əˈpɔɪnt.mənt/', 'noun', 'cuộc hẹn', 'I have a dentist appointment on Thursday morning.', 'Tôi có cuộc hẹn với nha sĩ vào sáng thứ Năm.', 1, 3),
    (@t1, 'physician', '/fɪˈzɪʃ.ən/', 'noun', 'bác sĩ nội khoa', 'Please consult your physician before starting the program.', 'Vui lòng hỏi bác sĩ trước khi bắt đầu chương trình.', 2, 7),
    (@t1, 'surgery', '/ˈsɝː.dʒɚ.i/', 'noun', 'ca phẫu thuật', 'The surgery lasted about two hours.', 'Ca phẫu thuật kéo dài khoảng hai giờ.', 2, 4),
    (@t1, 'vaccine', '/vækˈsiːn/', 'noun', 'vắc-xin', 'All staff are encouraged to get the flu vaccine.', 'Mọi nhân viên được khuyến khích tiêm vắc-xin cúm.', 2, 7),
    (@t1, 'clinic', '/ˈklɪn.ɪk/', 'noun', 'phòng khám', 'The new clinic opens on Main Street next week.', 'Phòng khám mới sẽ mở trên phố Main vào tuần tới.', 1, 3),
    (@t1, 'patient', '/ˈpeɪ.ʃənt/', 'noun', 'bệnh nhân', 'Each patient fills out a short form at the desk.', 'Mỗi bệnh nhân điền một mẫu ngắn tại quầy.', 1, 3),
    (@t1, 'diagnosis', '/ˌdaɪ.əɡˈnoʊ.sɪs/', 'noun', 'sự chẩn đoán', 'Early diagnosis improves the chances of recovery.', 'Chẩn đoán sớm làm tăng khả năng hồi phục.', 2, 7),
    (@t1, 'dosage', '/ˈdoʊ.sɪdʒ/', 'noun', 'liều lượng', 'Do not exceed the recommended dosage.', 'Không dùng quá liều lượng khuyến cáo.', 2, 7),
    (@t1, 'allergy', '/ˈæl.ɚ.dʒi/', 'noun', 'chứng dị ứng', 'He has an allergy to certain nuts.', 'Anh ấy bị dị ứng với một số loại hạt.', 2, 3),
    (@t1, 'checkup', '/ˈtʃek.ʌp/', 'noun', 'đợt khám sức khỏe', 'Employees receive a free medical checkup every year.', 'Nhân viên được khám sức khỏe miễn phí mỗi năm.', 1, 7),
    (@t1, 'recover', '/rɪˈkʌv.ɚ/', 'verb', 'hồi phục', 'She is recovering well after the operation.', 'Cô ấy đang hồi phục tốt sau ca mổ.', 1, 5),
    (@t1, 'ambulance', '/ˈæm.bjə.ləns/', 'noun', 'xe cứu thương', 'An ambulance arrived within five minutes.', 'Xe cứu thương đã đến trong vòng năm phút.', 1, 4),
    (@t1, 'nutrition', '/nuːˈtrɪʃ.ən/', 'noun', 'dinh dưỡng', 'Good nutrition helps employees stay productive.', 'Dinh dưỡng tốt giúp nhân viên làm việc hiệu quả.', 2, 7),
    (@t1, 'exercise', '/ˈek.sɚ.saɪz/', 'noun', 'sự tập thể dục', 'Regular exercise lowers the risk of heart disease.', 'Tập thể dục đều đặn làm giảm nguy cơ bệnh tim.', 1, 3),
    (@t1, 'therapy', '/ˈθer.ə.pi/', 'noun', 'liệu pháp điều trị', 'He attends physical therapy twice a week.', 'Anh ấy tập vật lý trị liệu hai lần mỗi tuần.', 2, 7),
    (@t1, 'fever', '/ˈfiː.vɚ/', 'noun', 'cơn sốt', 'The child had a high fever last night.', 'Đứa trẻ bị sốt cao đêm qua.', 1, 3),
    (@t1, 'injury', '/ˈɪn.dʒɚ.i/', 'noun', 'chấn thương', 'The injury kept him away from work for a month.', 'Chấn thương khiến anh ấy nghỉ làm một tháng.', 1, 7),
    (@t1, 'specialist', '/ˈspeʃ.əl.ɪst/', 'noun', 'bác sĩ chuyên khoa', 'You will need to see a specialist about your back.', 'Bạn cần gặp bác sĩ chuyên khoa về chứng đau lưng.', 2, 7),
    (@t1, 'referral', '/rɪˈfɝː.əl/', 'noun', 'giấy giới thiệu', 'A referral from your doctor is required.', 'Cần có giấy giới thiệu từ bác sĩ của bạn.', 2, 7),
    (@t1, 'medication', '/ˌmed.ɪˈkeɪ.ʃən/', 'noun', 'thuốc men', 'Keep all medication out of reach of children.', 'Để mọi loại thuốc xa tầm tay trẻ em.', 2, 7),
    (@t1, 'nurse', '/nɝːs/', 'noun', 'y tá', 'The nurse checked his blood pressure.', 'Y tá đo huyết áp cho anh ấy.', 1, 3),
    (@t1, 'wellness', '/ˈwel.nəs/', 'noun', 'sức khỏe toàn diện', 'The company runs a wellness program for staff.', 'Công ty tổ chức chương trình chăm sóc sức khỏe cho nhân viên.', 2, 7);

INSERT INTO vocab_topic (name, level, sort_order) VALUES ('Bất động sản & Xây dựng', 2, 11);
SET @t2 = (SELECT id FROM vocab_topic WHERE name = 'Bất động sản & Xây dựng');

INSERT INTO vocab_word (topic_id, word, ipa, pos, meaning_vi, example_en, example_vi, level, toeic_part) VALUES
    (@t2, 'landlord', '/ˈlænd.lɔːrd/', 'noun', 'chủ nhà cho thuê', 'The landlord agreed to repair the heating system.', 'Chủ nhà đồng ý sửa hệ thống sưởi.', 1, 7),
    (@t2, 'tenant', '/ˈten.ənt/', 'noun', 'người thuê nhà', 'Each tenant has a parking space in the garage.', 'Mỗi người thuê có một chỗ đậu xe trong ga-ra.', 1, 7),
    (@t2, 'lease', '/liːs/', 'noun', 'hợp đồng thuê', 'The lease runs for two years with an option to renew.', 'Hợp đồng thuê kéo dài hai năm và có thể gia hạn.', 2, 7),
    (@t2, 'rent', '/rent/', 'noun', 'tiền thuê', 'The monthly rent includes water and electricity.', 'Tiền thuê hằng tháng đã gồm điện và nước.', 1, 7),
    (@t2, 'property', '/ˈprɑː.pɚ.t̬i/', 'noun', 'bất động sản, tài sản', 'The property is located near the central station.', 'Bất động sản này nằm gần ga trung tâm.', 1, 7),
    (@t2, 'refurbish', '/ˌriːˈfɝː.bɪʃ/', 'verb', 'tân trang', 'The hotel was refurbished last winter.', 'Khách sạn đã được tân trang vào mùa đông năm ngoái.', 2, 5),
    (@t2, 'contractor', '/ˈkɑːn.træk.tɚ/', 'noun', 'nhà thầu', 'The contractor promised to finish before the holidays.', 'Nhà thầu hứa sẽ hoàn thành trước kỳ nghỉ lễ.', 2, 7),
    (@t2, 'blueprint', '/ˈbluː.prɪnt/', 'noun', 'bản vẽ thiết kế', 'The architect showed us the blueprint of the new office.', 'Kiến trúc sư cho chúng tôi xem bản vẽ văn phòng mới.', 2, 7),
    (@t2, 'permit', '/ˈpɝː.mɪt/', 'noun', 'giấy phép', 'A building permit is required before construction starts.', 'Cần có giấy phép xây dựng trước khi khởi công.', 2, 7),
    (@t2, 'foundation', '/faʊnˈdeɪ.ʃən/', 'noun', 'móng, nền tảng', 'Workers poured the foundation of the tower in May.', 'Công nhân đã đổ móng tòa tháp vào tháng Năm.', 2, 4),
    (@t2, 'furnished', '/ˈfɝː.nɪʃt/', 'adjective', 'đã có nội thất', 'We are looking for a furnished apartment near the office.', 'Chúng tôi đang tìm căn hộ có sẵn nội thất gần văn phòng.', 1, 3),
    (@t2, 'occupancy', '/ˈɑː.kjə.pən.si/', 'noun', 'tỷ lệ lấp đầy', 'The hotel has a high occupancy rate in July.', 'Khách sạn có tỷ lệ lấp đầy cao vào tháng Bảy.', 2, 7),
    (@t2, 'apartment', '/əˈpɑːrt.mənt/', 'noun', 'căn hộ', 'Their apartment has a view of the river.', 'Căn hộ của họ nhìn ra sông.', 1, 3),
    (@t2, 'utilities', '/juːˈtɪl.ə.t̬iz/', 'noun', 'tiện ích (điện, nước, ga)', 'Utilities are not included in the rent.', 'Tiền điện nước không bao gồm trong tiền thuê.', 2, 7),
    (@t2, 'zoning', '/ˈzoʊ.nɪŋ/', 'noun', 'quy hoạch phân khu', 'New zoning rules limit the height of buildings.', 'Quy định phân khu mới giới hạn chiều cao tòa nhà.', 2, 7),
    (@t2, 'demolish', '/dɪˈmɑː.lɪʃ/', 'verb', 'phá dỡ', 'The old warehouse will be demolished next month.', 'Nhà kho cũ sẽ bị phá dỡ vào tháng sau.', 2, 5),
    (@t2, 'quote', '/kwoʊt/', 'noun', 'bảng báo giá', 'Please send us a quote for the repair work.', 'Vui lòng gửi cho chúng tôi báo giá cho việc sửa chữa.', 1, 7),
    (@t2, 'excavation', '/ˌek.skəˈveɪ.ʃən/', 'noun', 'việc đào bới', 'Excavation for the new tunnel began in April.', 'Việc đào hầm mới bắt đầu vào tháng Tư.', 2, 4),
    (@t2, 'architect', '/ˈɑːr.kə.tekt/', 'noun', 'kiến trúc sư', 'The architect designed the museum extension.', 'Kiến trúc sư đã thiết kế phần mở rộng của bảo tàng.', 1, 7),
    (@t2, 'elevator', '/ˈel.ə.veɪ.t̬ɚ/', 'noun', 'thang máy', 'The elevator is out of service until noon.', 'Thang máy ngừng hoạt động đến trưa.', 1, 4),
    (@t2, 'layout', '/ˈleɪ.aʊt/', 'noun', 'cách bố trí mặt bằng', 'The open layout makes the office feel larger.', 'Cách bố trí mở khiến văn phòng có cảm giác rộng hơn.', 2, 7),
    (@t2, 'appraisal', '/əˈpreɪ.zəl/', 'noun', 'sự định giá', 'An independent appraisal set the value at two million dollars.', 'Một đợt định giá độc lập xác định giá trị là hai triệu đô la.', 2, 7),
    (@t2, 'commute', '/kəˈmjuːt/', 'noun', 'quãng đường đi làm', 'His daily commute takes about forty minutes.', 'Quãng đường đi làm hằng ngày của anh ấy mất khoảng bốn mươi phút.', 1, 3),
    (@t2, 'spacious', '/ˈspeɪ.ʃəs/', 'adjective', 'rộng rãi', 'The spacious conference room seats fifty people.', 'Phòng họp rộng rãi có thể chứa năm mươi người.', 1, 7),
    (@t2, 'scaffold', '/ˈskæf.oʊld/', 'noun', 'giàn giáo', 'Workers put up a scaffold along the front wall.', 'Công nhân dựng giàn giáo dọc bức tường phía trước.', 2, 4);

INSERT INTO vocab_topic (name, level, sort_order) VALUES ('Công nghệ & Hệ thống', 2, 12);
SET @t3 = (SELECT id FROM vocab_topic WHERE name = 'Công nghệ & Hệ thống');

INSERT INTO vocab_word (topic_id, word, ipa, pos, meaning_vi, example_en, example_vi, level, toeic_part) VALUES
    (@t3, 'software', '/ˈsɑːft.wer/', 'noun', 'phần mềm', 'The accounting software was updated last night.', 'Phần mềm kế toán đã được cập nhật đêm qua.', 1, 7),
    (@t3, 'upgrade', '/ˈʌp.ɡreɪd/', 'noun', 'bản nâng cấp', 'The upgrade will improve the speed of the system.', 'Bản nâng cấp sẽ cải thiện tốc độ của hệ thống.', 1, 7),
    (@t3, 'install', '/ɪnˈstɔːl/', 'verb', 'cài đặt, lắp đặt', 'A technician will install the new printer tomorrow.', 'Kỹ thuật viên sẽ lắp máy in mới vào ngày mai.', 1, 5),
    (@t3, 'password', '/ˈpæs.wɝːd/', 'noun', 'mật khẩu', 'Please change your password every ninety days.', 'Vui lòng đổi mật khẩu mỗi chín mươi ngày.', 1, 7),
    (@t3, 'network', '/ˈnet.wɝːk/', 'noun', 'mạng lưới', 'The office network was down for an hour.', 'Mạng văn phòng bị gián đoạn một tiếng.', 1, 7),
    (@t3, 'server', '/ˈsɝː.vɚ/', 'noun', 'máy chủ', 'All files are stored on a secure server.', 'Mọi tệp được lưu trên một máy chủ bảo mật.', 2, 7),
    (@t3, 'database', '/ˈdeɪ.t̬ə.beɪs/', 'noun', 'cơ sở dữ liệu', 'The customer database contains over ten thousand records.', 'Cơ sở dữ liệu khách hàng có hơn mười nghìn bản ghi.', 2, 7),
    (@t3, 'backup', '/ˈbæk.ʌp/', 'noun', 'bản sao lưu', 'Make a backup of your files before the update.', 'Hãy sao lưu tệp của bạn trước khi cập nhật.', 1, 7),
    (@t3, 'firewall', '/ˈfaɪr.wɑːl/', 'noun', 'tường lửa', 'The firewall blocks unauthorized access to the system.', 'Tường lửa chặn truy cập trái phép vào hệ thống.', 2, 7),
    (@t3, 'malfunction', '/mælˈfʌŋk.ʃən/', 'noun', 'sự trục trặc', 'A malfunction in the scanner delayed the project.', 'Sự trục trặc của máy quét làm chậm dự án.', 2, 7),
    (@t3, 'troubleshoot', '/ˈtrʌb.əl.ʃuːt/', 'verb', 'xử lý sự cố', 'The team will troubleshoot the connection problem.', 'Nhóm sẽ xử lý sự cố kết nối.', 2, 5),
    (@t3, 'download', '/ˈdaʊn.loʊd/', 'verb', 'tải xuống', 'You can download the form from our website.', 'Bạn có thể tải mẫu đơn từ trang web của chúng tôi.', 1, 5),
    (@t3, 'bandwidth', '/ˈbænd.wɪdθ/', 'noun', 'băng thông', 'Video calls need more bandwidth than email.', 'Gọi video cần nhiều băng thông hơn email.', 2, 7),
    (@t3, 'encryption', '/ɪnˈkrɪp.ʃən/', 'noun', 'sự mã hóa', 'Encryption protects customer data during transfer.', 'Mã hóa bảo vệ dữ liệu khách hàng khi truyền đi.', 2, 7),
    (@t3, 'compatible', '/kəmˈpæt̬.ə.bəl/', 'adjective', 'tương thích', 'This printer is compatible with most laptops.', 'Máy in này tương thích với hầu hết laptop.', 2, 5),
    (@t3, 'interface', '/ˈɪn.t̬ɚ.feɪs/', 'noun', 'giao diện', 'The new interface is easier to use.', 'Giao diện mới dễ sử dụng hơn.', 2, 7),
    (@t3, 'browser', '/ˈbraʊ.zɚ/', 'noun', 'trình duyệt', 'Open the website in a different browser.', 'Hãy mở trang web bằng trình duyệt khác.', 1, 7),
    (@t3, 'device', '/dɪˈvaɪs/', 'noun', 'thiết bị', 'Employees may use personal devices at work.', 'Nhân viên có thể dùng thiết bị cá nhân khi làm việc.', 1, 7),
    (@t3, 'wireless', '/ˈwaɪr.ləs/', 'adjective', 'không dây', 'Free wireless internet is available in the lobby.', 'Internet không dây miễn phí có ở sảnh.', 1, 4),
    (@t3, 'update', '/ˈʌp.deɪt/', 'noun', 'bản cập nhật', 'An update for the app is now available.', 'Hiện đã có bản cập nhật cho ứng dụng.', 1, 7),
    (@t3, 'automate', '/ˈɔː.t̬ə.meɪt/', 'verb', 'tự động hóa', 'The firm plans to automate its billing process.', 'Công ty dự định tự động hóa quy trình thanh toán.', 2, 5),
    (@t3, 'login', '/ˈlɑː.ɡɪn/', 'noun', 'thông tin đăng nhập', 'Use your login to access the staff portal.', 'Hãy dùng thông tin đăng nhập để vào cổng nhân viên.', 1, 7),
    (@t3, 'cloud', '/klaʊd/', 'noun', 'điện toán đám mây', 'We moved all our files to the cloud.', 'Chúng tôi đã chuyển toàn bộ tệp lên đám mây.', 1, 7),
    (@t3, 'outage', '/ˈaʊ.t̬ɪdʒ/', 'noun', 'sự cố mất dịch vụ', 'A power outage interrupted the meeting.', 'Sự cố mất điện đã làm gián đoạn cuộc họp.', 2, 7),
    (@t3, 'technician', '/tekˈnɪʃ.ən/', 'noun', 'kỹ thuật viên', 'The technician repaired the copier in ten minutes.', 'Kỹ thuật viên sửa máy photocopy trong mười phút.', 1, 3);

INSERT INTO vocab_topic (name, level, sort_order) VALUES ('Hợp đồng & Pháp lý', 2, 13);
SET @t4 = (SELECT id FROM vocab_topic WHERE name = 'Hợp đồng & Pháp lý');

INSERT INTO vocab_word (topic_id, word, ipa, pos, meaning_vi, example_en, example_vi, level, toeic_part) VALUES
    (@t4, 'contract', '/ˈkɑːn.trækt/', 'noun', 'hợp đồng', 'Both parties signed the contract on Monday.', 'Cả hai bên đã ký hợp đồng vào thứ Hai.', 1, 7),
    (@t4, 'clause', '/klɑːz/', 'noun', 'điều khoản', 'The last clause explains how to end the agreement.', 'Điều khoản cuối giải thích cách chấm dứt thỏa thuận.', 2, 7),
    (@t4, 'agreement', '/əˈɡriː.mənt/', 'noun', 'thỏa thuận', 'The two companies reached an agreement after long talks.', 'Hai công ty đạt được thỏa thuận sau các cuộc đàm phán dài.', 1, 7),
    (@t4, 'negotiate', '/nɪˈɡoʊ.ʃi.eɪt/', 'verb', 'đàm phán', 'Managers will negotiate the terms with the supplier.', 'Các quản lý sẽ đàm phán điều khoản với nhà cung cấp.', 2, 5),
    (@t4, 'comply', '/kəmˈplaɪ/', 'verb', 'tuân thủ', 'All vendors must comply with the safety standards.', 'Mọi nhà cung cấp phải tuân thủ tiêu chuẩn an toàn.', 2, 5),
    (@t4, 'regulation', '/ˌreɡ.jəˈleɪ.ʃən/', 'noun', 'quy định', 'A new regulation limits the use of plastic bags.', 'Một quy định mới hạn chế việc dùng túi nhựa.', 2, 7),
    (@t4, 'liability', '/ˌlaɪ.əˈbɪl.ə.t̬i/', 'noun', 'trách nhiệm pháp lý', 'The firm accepts no liability for lost items.', 'Công ty không chịu trách nhiệm với đồ thất lạc.', 2, 7),
    (@t4, 'indemnity', '/ɪnˈdem.nə.t̬i/', 'noun', 'sự bồi hoàn', 'The supplier provides indemnity against any damage.', 'Nhà cung cấp bồi hoàn mọi thiệt hại.', 2, 7),
    (@t4, 'terminate', '/ˈtɝː.mə.neɪt/', 'verb', 'chấm dứt', 'Either party may terminate the contract with notice.', 'Mỗi bên đều có thể chấm dứt hợp đồng khi có thông báo.', 2, 5),
    (@t4, 'amend', '/əˈmend/', 'verb', 'sửa đổi', 'The board voted to amend the company rules.', 'Hội đồng quản trị đã biểu quyết sửa đổi quy định công ty.', 2, 5),
    (@t4, 'binding', '/ˈbaɪn.dɪŋ/', 'adjective', 'có hiệu lực ràng buộc', 'The agreement is legally binding for both sides.', 'Thỏa thuận có hiệu lực ràng buộc pháp lý với cả hai bên.', 2, 5),
    (@t4, 'party', '/ˈpɑːr.t̬i/', 'noun', 'bên tham gia hợp đồng', 'The first party agrees to deliver the goods by June.', 'Bên thứ nhất đồng ý giao hàng trước tháng Sáu.', 2, 7),
    (@t4, 'signature', '/ˈsɪɡ.nə.tʃɚ/', 'noun', 'chữ ký', 'Your signature is required at the bottom of the page.', 'Cần có chữ ký của bạn ở cuối trang.', 1, 7),
    (@t4, 'confidential', '/ˌkɑːn.fɪˈden.ʃəl/', 'adjective', 'bảo mật', 'All client records are strictly confidential.', 'Mọi hồ sơ khách hàng đều được bảo mật nghiêm ngặt.', 2, 5),
    (@t4, 'copyright', '/ˈkɑː.pi.raɪt/', 'noun', 'bản quyền', 'The photographer holds the copyright to the images.', 'Nhiếp ảnh gia giữ bản quyền các bức ảnh.', 2, 7),
    (@t4, 'patent', '/ˈpæt̬.ənt/', 'noun', 'bằng sáng chế', 'The company filed a patent for its new engine.', 'Công ty đã nộp đơn xin cấp bằng sáng chế cho động cơ mới.', 2, 7),
    (@t4, 'lawsuit', '/ˈlɑː.suːt/', 'noun', 'vụ kiện', 'The lawsuit was settled out of court.', 'Vụ kiện được giải quyết ngoài tòa.', 2, 7),
    (@t4, 'attorney', '/əˈtɝː.ni/', 'noun', 'luật sư', 'Please ask your attorney to review the document.', 'Vui lòng nhờ luật sư của bạn xem lại tài liệu.', 2, 7),
    (@t4, 'jurisdiction', '/ˌdʒʊr.ɪsˈdɪk.ʃən/', 'noun', 'thẩm quyền pháp lý', 'The case falls under the jurisdiction of the state court.', 'Vụ việc thuộc thẩm quyền của tòa án tiểu bang.', 2, 7),
    (@t4, 'penalty', '/ˈpen.əl.t̬i/', 'noun', 'tiền phạt, hình phạt', 'A late payment penalty of five percent applies.', 'Khoản phạt thanh toán trễ năm phần trăm sẽ được áp dụng.', 2, 7),
    (@t4, 'violation', '/ˌvaɪ.əˈleɪ.ʃən/', 'noun', 'sự vi phạm', 'Parking here is a violation of city rules.', 'Đậu xe ở đây là vi phạm quy định của thành phố.', 2, 7),
    (@t4, 'legitimate', '/ləˈdʒɪt̬.ə.mət/', 'adjective', 'hợp pháp, chính đáng', 'We only work with legitimate suppliers.', 'Chúng tôi chỉ làm việc với các nhà cung cấp hợp pháp.', 2, 5),
    (@t4, 'notarize', '/ˈnoʊ.t̬ɚ.aɪz/', 'verb', 'công chứng', 'The document must be notarized before submission.', 'Tài liệu phải được công chứng trước khi nộp.', 2, 5),
    (@t4, 'stipulate', '/ˈstɪp.jə.leɪt/', 'verb', 'quy định rõ', 'The contract stipulates a delivery date of March 1.', 'Hợp đồng quy định rõ ngày giao hàng là 1 tháng Ba.', 2, 5),
    (@t4, 'renew', '/rɪˈnuː/', 'verb', 'gia hạn', 'You can renew your membership online.', 'Bạn có thể gia hạn tư cách hội viên trực tuyến.', 1, 5);

INSERT INTO vocab_topic (name, level, sort_order) VALUES ('Sân bay & Khách sạn', 1, 14);
SET @t5 = (SELECT id FROM vocab_topic WHERE name = 'Sân bay & Khách sạn');

INSERT INTO vocab_word (topic_id, word, ipa, pos, meaning_vi, example_en, example_vi, level, toeic_part) VALUES
    (@t5, 'aisle', '/aɪl/', 'noun', 'lối đi giữa các hàng ghế', 'I would like an aisle seat, please.', 'Tôi muốn một ghế cạnh lối đi.', 1, 4),
    (@t5, 'turbulence', '/ˈtɝː.bjə.ləns/', 'noun', 'nhiễu động không khí', 'The plane shook for a few minutes because of turbulence.', 'Máy bay rung lắc vài phút vì nhiễu động.', 2, 4),
    (@t5, 'carry-on', '/ˈker.i.ɑːn/', 'noun', 'hành lý xách tay', 'Only one carry-on bag is allowed per passenger.', 'Mỗi hành khách chỉ được mang một hành lý xách tay.', 1, 4),
    (@t5, 'runway', '/ˈrʌn.weɪ/', 'noun', 'đường băng', 'The plane waited on the runway for takeoff.', 'Máy bay chờ trên đường băng để cất cánh.', 1, 4),
    (@t5, 'arrival', '/əˈraɪ.vəl/', 'noun', 'sự đến nơi', 'Upon arrival, please go to the front desk.', 'Khi đến nơi, vui lòng ra quầy lễ tân.', 1, 4),
    (@t5, 'layover', '/ˈleɪ.oʊ.vɚ/', 'noun', 'thời gian quá cảnh', 'We had a three-hour layover in Singapore.', 'Chúng tôi quá cảnh ba tiếng ở Singapore.', 2, 7),
    (@t5, 'check-in', '/ˈtʃek.ɪn/', 'noun', 'thủ tục nhận phòng, làm thủ tục', 'Online check-in opens twenty-four hours before the flight.', 'Làm thủ tục trực tuyến mở trước chuyến bay hai mươi bốn giờ.', 1, 7),
    (@t5, 'passport', '/ˈpæs.pɔːrt/', 'noun', 'hộ chiếu', 'Remember to bring your passport to the airport.', 'Nhớ mang hộ chiếu ra sân bay.', 1, 3),
    (@t5, 'gate', '/ɡeɪt/', 'noun', 'cổng ra máy bay', 'Your flight will leave from gate twelve.', 'Chuyến bay của bạn sẽ khởi hành từ cổng mười hai.', 1, 4),
    (@t5, 'cancel', '/ˈkæn.səl/', 'verb', 'hủy', 'The airline canceled the flight because of the storm.', 'Hãng hàng không hủy chuyến bay vì bão.', 1, 5),
    (@t5, 'baggage', '/ˈbæɡ.ɪdʒ/', 'noun', 'hành lý ký gửi', 'Baggage claim is located on the lower level.', 'Khu nhận hành lý nằm ở tầng dưới.', 1, 4),
    (@t5, 'checkout', '/ˈtʃek.aʊt/', 'noun', 'thủ tục trả phòng', 'Checkout is at 11:00 A.M.', 'Giờ trả phòng là 11 giờ sáng.', 1, 3),
    (@t5, 'suite', '/swiːt/', 'noun', 'phòng hạng sang', 'They booked a suite for the three-day conference.', 'Họ đặt một phòng hạng sang cho hội nghị ba ngày.', 1, 7),
    (@t5, 'concierge', '/ˌkɑːn.siˈerʒ/', 'noun', 'nhân viên hỗ trợ khách', 'The concierge can arrange a taxi for you.', 'Nhân viên hỗ trợ khách có thể gọi taxi giúp bạn.', 2, 3),
    (@t5, 'housekeeping', '/ˈhaʊsˌkiː.pɪŋ/', 'noun', 'bộ phận buồng phòng', 'Housekeeping cleans the rooms between nine and noon.', 'Bộ phận buồng phòng dọn phòng từ chín giờ đến trưa.', 1, 3),
    (@t5, 'amenities', '/əˈmen.ə.t̬iz/', 'noun', 'tiện nghi', 'The hotel amenities include a pool and a gym.', 'Tiện nghi khách sạn gồm hồ bơi và phòng tập.', 2, 7),
    (@t5, 'lobby', '/ˈlɑː.bi/', 'noun', 'sảnh', 'Please wait for me in the hotel lobby.', 'Vui lòng đợi tôi ở sảnh khách sạn.', 1, 3),
    (@t5, 'shuttle', '/ˈʃʌt̬.əl/', 'noun', 'xe đưa đón', 'A free shuttle runs between the airport and the hotel.', 'Xe đưa đón miễn phí chạy giữa sân bay và khách sạn.', 1, 4),
    (@t5, 'voucher', '/ˈvaʊ.tʃɚ/', 'noun', 'phiếu ưu đãi', 'Each guest received a meal voucher.', 'Mỗi khách nhận một phiếu ăn.', 2, 7),
    (@t5, 'rebook', '/ˌriːˈbʊk/', 'verb', 'đặt lại', 'Passengers may rebook for a later flight at no cost.', 'Hành khách có thể đặt lại chuyến muộn hơn miễn phí.', 2, 5),
    (@t5, 'stopover', '/ˈstɑːpˌoʊ.vɚ/', 'noun', 'điểm dừng chân', 'The tour includes a two-day stopover in Dubai.', 'Chuyến tham quan có hai ngày dừng chân ở Dubai.', 2, 7),
    (@t5, 'sightseeing', '/ˈsaɪtˌsiː.ɪŋ/', 'noun', 'việc tham quan', 'We spent the afternoon sightseeing in the old town.', 'Chúng tôi dành buổi chiều tham quan khu phố cổ.', 1, 4),
    (@t5, 'excursion', '/ɪkˈskɝː.ʒən/', 'noun', 'chuyến tham quan ngắn', 'The hotel offers a boat excursion on Sundays.', 'Khách sạn tổ chức chuyến đi thuyền ngắn vào các Chủ nhật.', 2, 4),
    (@t5, 'overbook', '/ˌoʊ.vɚˈbʊk/', 'verb', 'nhận đặt chỗ vượt quá số lượng', 'The airline overbooked the flight by ten seats.', 'Hãng hàng không đã bán vượt mười chỗ cho chuyến bay.', 2, 5),
    (@t5, 'terminal', '/ˈtɝː.mə.nəl/', 'noun', 'nhà ga', 'International flights depart from terminal two.', 'Các chuyến bay quốc tế khởi hành từ nhà ga số hai.', 1, 4);
