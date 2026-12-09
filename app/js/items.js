// KHO HÌNH (SPEC mục 5): mỗi hình là một ảnh Fluent Emoji 3D (MIT) trong app/img/<id>.webp.
// - name: tên Cú đọc (có từ chỉ loại: "quả táo", "con vịt").
// - word: từ không có từ chỉ loại (dùng cho trò Chữ đầu tiên: "táo").
// - group: animal | fruit | veg | food | toy | vehicle | thing | clothes | nature | people
// - color: màu chính (red orange yellow green blue purple pink brown white black gray)
// - tags: thuộc tính để các trò Tư duy hỏi (fly bay, swim bơi, walk chạy/đi, farm vật nuôi, wild thú rừng, sea biển, edible ăn được, sky trên trời, music nhạc cụ, wheels có bánh xe…)
// - size: kích thước thật 1 (rất nhỏ) → 5 (rất to), để so to – nhỏ / sắp thứ tự cho hợp lý.
// - fluent: tên thư mục trong microsoft/fluentui-emoji (scripts/get-images.mjs tải theo tên này).

const I = (id, fluent, name, word, group, color, size, tags = []) => ({ id, fluent, name, word, group, color, size, tags });

export const ITEMS = [
  // ---------- Con vật ----------
  I('dog', 'Dog', 'con chó', 'chó', 'animal', 'multi', 3, ['walk', 'farm']),
  I('cat', 'Cat', 'con mèo', 'mèo', 'animal', 'orange', 2, ['walk', 'farm']),
  I('mouse', 'Mouse', 'con chuột', 'chuột', 'animal', 'gray', 1, ['walk']),
  I('rabbit', 'Rabbit', 'con thỏ', 'thỏ', 'animal', 'white', 2, ['walk', 'farm']),
  I('bear', 'Bear', 'con gấu', 'gấu', 'animal', 'brown', 4, ['walk', 'wild']),
  I('panda', 'Panda', 'con gấu trúc', 'gấu trúc', 'animal', 'multi', 4, ['walk', 'wild']),
  I('tiger', 'Tiger', 'con hổ', 'hổ', 'animal', 'orange', 4, ['walk', 'wild']),
  I('lion', 'Lion', 'con sư tử', 'sư tử', 'animal', 'yellow', 4, ['walk', 'wild']),
  I('elephant', 'Elephant', 'con voi', 'voi', 'animal', 'gray', 5, ['walk', 'wild']),
  I('giraffe', 'Giraffe', 'con hươu cao cổ', 'hươu cao cổ', 'animal', 'yellow', 5, ['walk', 'wild']),
  I('zebra', 'Zebra', 'con ngựa vằn', 'ngựa vằn', 'animal', 'multi', 4, ['walk', 'wild']),
  I('horse', 'Horse', 'con ngựa', 'ngựa', 'animal', 'brown', 4, ['walk', 'farm']),
  I('cow', 'Cow', 'con bò', 'bò', 'animal', 'white', 4, ['walk', 'farm']),
  I('pig', 'Pig', 'con lợn', 'lợn', 'animal', 'pink', 3, ['walk', 'farm']),
  I('sheep', 'Ewe', 'con cừu', 'cừu', 'animal', 'white', 3, ['walk', 'farm']),
  I('goat', 'Goat', 'con dê', 'dê', 'animal', 'brown', 3, ['walk', 'farm']),
  I('chicken', 'Chicken', 'con gà', 'gà', 'animal', 'white', 2, ['walk', 'farm']),
  I('rooster', 'Rooster', 'con gà trống', 'gà trống', 'animal', 'red', 2, ['walk', 'farm']),
  I('chick', 'Baby chick', 'con gà con', 'gà con', 'animal', 'yellow', 1, ['walk', 'farm']),
  I('hatching', 'Hatching chick', 'gà con nở', 'gà con', 'animal', 'yellow', 1, ['farm']),
  I('duck', 'Duck', 'con vịt', 'vịt', 'animal', 'multi', 2, ['swim', 'fly', 'farm']),
  I('swan', 'Swan', 'con thiên nga', 'thiên nga', 'animal', 'white', 3, ['swim', 'fly']),
  I('owl', 'Owl', 'con cú', 'cú', 'animal', 'brown', 2, ['fly', 'wild']),
  I('eagle', 'Eagle', 'con đại bàng', 'đại bàng', 'animal', 'brown', 3, ['fly', 'wild']),
  I('parrot', 'Parrot', 'con vẹt', 'vẹt', 'animal', 'multi', 2, ['fly']),
  I('penguin', 'Penguin', 'con chim cánh cụt', 'chim cánh cụt', 'animal', 'multi', 3, ['swim', 'walk']),
  I('bird', 'Bird', 'con chim', 'chim', 'animal', 'red', 1, ['fly']),
  I('flamingo', 'Flamingo', 'con hồng hạc', 'hồng hạc', 'animal', 'pink', 3, ['fly', 'walk']),
  I('peacock', 'Peacock', 'con công', 'công', 'animal', 'green', 3, ['walk']),
  I('butterfly', 'Butterfly', 'con bướm', 'bướm', 'animal', 'orange', 1, ['fly']),
  I('bee', 'Honeybee', 'con ong', 'ong', 'animal', 'yellow', 1, ['fly']),
  I('ladybug', 'Lady beetle', 'con bọ rùa', 'bọ rùa', 'animal', 'red', 1, ['fly']),
  I('snail', 'Snail', 'con ốc sên', 'ốc sên', 'animal', 'brown', 1, ['walk']),
  I('ant', 'Ant', 'con kiến', 'kiến', 'animal', 'black', 1, ['walk']),
  I('frog', 'Frog', 'con ếch', 'ếch', 'animal', 'green', 1, ['swim', 'walk']),
  I('turtle', 'Turtle', 'con rùa', 'rùa', 'animal', 'green', 2, ['swim', 'walk']),
  I('snake', 'Snake', 'con rắn', 'rắn', 'animal', 'green', 2, ['wild']),
  I('crocodile', 'Crocodile', 'con cá sấu', 'cá sấu', 'animal', 'green', 4, ['swim', 'wild']),
  I('fish', 'Fish', 'con cá', 'cá', 'animal', 'blue', 1, ['swim', 'sea']),
  I('tropical-fish', 'Tropical fish', 'con cá cảnh', 'cá cảnh', 'animal', 'multi', 1, ['swim', 'sea']),
  I('blowfish', 'Blowfish', 'con cá nóc', 'cá nóc', 'animal', 'multi', 1, ['swim', 'sea']),
  I('dolphin', 'Dolphin', 'con cá heo', 'cá heo', 'animal', 'blue', 4, ['swim', 'sea']),
  I('whale', 'Spouting whale', 'con cá voi', 'cá voi', 'animal', 'blue', 5, ['swim', 'sea']),
  I('shark', 'Shark', 'con cá mập', 'cá mập', 'animal', 'gray', 4, ['swim', 'sea']),
  I('octopus', 'Octopus', 'con bạch tuộc', 'bạch tuộc', 'animal', 'multi', 2, ['swim', 'sea']),
  I('crab', 'Crab', 'con cua', 'cua', 'animal', 'red', 1, ['swim', 'sea', 'walk']),
  I('shrimp', 'Shrimp', 'con tôm', 'tôm', 'animal', 'orange', 1, ['swim', 'sea']),
  I('seal', 'Seal', 'con hải cẩu', 'hải cẩu', 'animal', 'gray', 3, ['swim', 'sea']),
  I('monkey', 'Monkey', 'con khỉ', 'khỉ', 'animal', 'brown', 2, ['walk', 'wild']),
  I('fox', 'Fox', 'con cáo', 'cáo', 'animal', 'orange', 2, ['walk', 'wild']),
  I('hedgehog', 'Hedgehog', 'con nhím', 'nhím', 'animal', 'brown', 1, ['walk', 'wild']),
  I('camel', 'Two-hump camel', 'con lạc đà', 'lạc đà', 'animal', 'brown', 5, ['walk', 'wild']),
  I('kangaroo', 'Kangaroo', 'con chuột túi', 'chuột túi', 'animal', 'brown', 4, ['walk', 'wild']),
  I('koala', 'Koala', 'con gấu túi', 'gấu túi', 'animal', 'gray', 2, ['wild']),
  I('dinosaur', 'T-rex', 'con khủng long', 'khủng long', 'animal', 'green', 5, ['walk', 'wild']),
  I('hippo', 'Hippopotamus', 'con hà mã', 'hà mã', 'animal', 'gray', 5, ['swim', 'wild']),

  // ---------- Trái cây ----------
  I('apple', 'Red apple', 'quả táo', 'táo', 'fruit', 'red', 1, ['edible']),
  I('green-apple', 'Green apple', 'quả táo xanh', 'táo xanh', 'fruit', 'green', 1, ['edible']),
  I('banana', 'Banana', 'quả chuối', 'chuối', 'fruit', 'yellow', 1, ['edible']),
  I('grapes', 'Grapes', 'chùm nho', 'nho', 'fruit', 'purple', 1, ['edible']),
  I('strawberry', 'Strawberry', 'quả dâu tây', 'dâu tây', 'fruit', 'red', 1, ['edible']),
  I('watermelon', 'Watermelon', 'quả dưa hấu', 'dưa hấu', 'fruit', 'multi', 2, ['edible']),
  I('orange', 'Tangerine', 'quả cam', 'cam', 'fruit', 'orange', 1, ['edible']),
  I('lemon', 'Lemon', 'quả chanh', 'chanh', 'fruit', 'yellow', 1, ['edible']),
  I('pineapple', 'Pineapple', 'quả dứa', 'dứa', 'fruit', 'multi', 2, ['edible']),
  I('cherries', 'Cherries', 'quả anh đào', 'anh đào', 'fruit', 'red', 1, ['edible']),
  I('peach', 'Peach', 'quả đào', 'đào', 'fruit', 'multi', 1, ['edible']),
  I('pear', 'Pear', 'quả lê', 'lê', 'fruit', 'yellow', 1, ['edible']),
  I('mango', 'Mango', 'quả xoài', 'xoài', 'fruit', 'yellow', 1, ['edible']),
  I('kiwi', 'Kiwi fruit', 'quả kiwi', 'kiwi', 'fruit', 'green', 1, ['edible']),
  I('coconut', 'Coconut', 'quả dừa', 'dừa', 'fruit', 'brown', 2, ['edible']),
  I('blueberries', 'Blueberries', 'quả việt quất', 'việt quất', 'fruit', 'multi', 1, ['edible']),
  I('melon', 'Melon', 'quả dưa lưới', 'dưa lưới', 'fruit', 'green', 2, ['edible']),

  // ---------- Rau củ ----------
  I('carrot', 'Carrot', 'củ cà rốt', 'cà rốt', 'veg', 'orange', 1, ['edible']),
  I('pepper', 'Hot pepper', 'quả ớt', 'ớt', 'veg', 'red', 1, ['edible']),
  I('corn', 'Ear of corn', 'bắp ngô', 'ngô', 'veg', 'yellow', 1, ['edible']),
  I('broccoli', 'Broccoli', 'cây súp lơ', 'súp lơ', 'veg', 'green', 1, ['edible']),
  I('tomato', 'Tomato', 'quả cà chua', 'cà chua', 'veg', 'red', 1, ['edible']),
  I('eggplant', 'Eggplant', 'quả cà tím', 'cà tím', 'veg', 'purple', 1, ['edible']),
  I('potato', 'Potato', 'củ khoai tây', 'khoai tây', 'veg', 'brown', 1, ['edible']),
  I('mushroom', 'Mushroom', 'cây nấm', 'nấm', 'veg', 'red', 1, ['edible']),
  I('greens', 'Leafy green', 'mớ rau', 'rau', 'veg', 'green', 1, ['edible']),

  // ---------- Đồ ăn ----------
  I('bread', 'Bread', 'ổ bánh mì', 'bánh mì', 'food', 'brown', 1, ['edible']),
  I('cookie', 'Cookie', 'cái bánh quy', 'bánh quy', 'food', 'brown', 1, ['edible']),
  I('cake', 'Birthday cake', 'cái bánh sinh nhật', 'bánh sinh nhật', 'food', 'multi', 2, ['edible']),
  I('doughnut', 'Doughnut', 'cái bánh rán', 'bánh rán', 'food', 'multi', 1, ['edible']),
  I('cupcake', 'Cupcake', 'cái bánh kem nhỏ', 'bánh kem', 'food', 'pink', 1, ['edible']),
  I('lollipop', 'Lollipop', 'cây kẹo mút', 'kẹo mút', 'food', 'multi', 1, ['edible']),
  I('candy', 'Candy', 'cái kẹo', 'kẹo', 'food', 'multi', 1, ['edible']),
  I('ice-cream', 'Soft ice cream', 'cây kem', 'kem', 'food', 'multi', 1, ['edible']),
  I('pizza', 'Pizza', 'miếng bánh pi-da', 'pi-da', 'food', 'yellow', 1, ['edible']),
  I('milk', 'Glass of milk', 'cốc sữa', 'sữa', 'food', 'white', 1, ['edible']),
  I('honey', 'Honey pot', 'hũ mật ong', 'mật ong', 'food', 'multi', 1, ['edible']),
  I('cheese', 'Cheese wedge', 'miếng phô mai', 'phô mai', 'food', 'yellow', 1, ['edible']),
  I('rice', 'Cooked rice', 'bát cơm', 'cơm', 'food', 'multi', 1, ['edible']),
  I('egg', 'Egg', 'quả trứng', 'trứng', 'food', 'brown', 1, ['edible']),
  I('bone', 'Bone', 'khúc xương', 'xương', 'food', 'white', 1, []),

  // ---------- Đồ chơi, nhạc cụ ----------
  I('teddy', 'Teddy bear', 'con gấu bông', 'gấu bông', 'toy', 'brown', 2, []),
  I('ball', 'Soccer ball', 'quả bóng', 'bóng', 'toy', 'multi', 2, []),
  I('basketball', 'Basketball', 'quả bóng rổ', 'bóng rổ', 'toy', 'orange', 2, []),
  I('balloon', 'Balloon', 'quả bóng bay', 'bóng bay', 'toy', 'red', 2, ['fly', 'sky']),
  I('kite', 'Kite', 'cái diều', 'diều', 'toy', 'multi', 2, ['fly', 'sky']),
  I('yoyo', 'Yo-yo', 'cái yo-yo', 'yo-yo', 'toy', 'purple', 1, []),
  I('puzzle', 'Puzzle piece', 'mảnh ghép', 'mảnh ghép', 'toy', 'green', 1, []),
  I('dolls', 'Nesting dolls', 'búp bê gỗ', 'búp bê', 'toy', 'red', 1, []),
  I('robot', 'Robot', 'rô-bốt', 'rô-bốt', 'toy', 'gray', 2, []),
  I('gift', 'Wrapped gift', 'hộp quà', 'quà', 'toy', 'multi', 2, []),
  I('crayon', 'Crayon', 'bút sáp màu', 'bút sáp', 'thing', 'green', 1, []),
  I('drum', 'Drum', 'cái trống', 'trống', 'toy', 'multi', 2, ['music']),
  I('guitar', 'Guitar', 'cây đàn ghi-ta', 'đàn', 'toy', 'red', 3, ['music']),
  I('trumpet', 'Trumpet', 'cái kèn', 'kèn', 'toy', 'yellow', 2, ['music']),

  // ---------- Xe cộ ----------
  I('car', 'Automobile', 'xe ô tô', 'xe', 'vehicle', 'red', 4, ['wheels', 'road']),
  I('bus', 'Bus', 'xe buýt', 'xe buýt', 'vehicle', 'yellow', 5, ['wheels', 'road']),
  I('bicycle', 'Bicycle', 'xe đạp', 'xe đạp', 'vehicle', 'multi', 3, ['wheels', 'road']),
  I('scooter', 'Motor scooter', 'xe máy', 'xe máy', 'vehicle', 'red', 3, ['wheels', 'road']),
  I('fire-engine', 'Fire engine', 'xe cứu hỏa', 'xe cứu hỏa', 'vehicle', 'red', 5, ['wheels', 'road']),
  I('ambulance', 'Ambulance', 'xe cứu thương', 'xe cứu thương', 'vehicle', 'white', 5, ['wheels', 'road']),
  I('police-car', 'Police car', 'xe cảnh sát', 'xe cảnh sát', 'vehicle', 'multi', 4, ['wheels', 'road']),
  I('taxi', 'Taxi', 'xe tắc-xi', 'tắc-xi', 'vehicle', 'yellow', 4, ['wheels', 'road']),
  I('truck', 'Delivery truck', 'xe tải', 'xe tải', 'vehicle', 'multi', 5, ['wheels', 'road']),
  I('tractor', 'Tractor', 'máy cày', 'máy cày', 'vehicle', 'green', 5, ['wheels', 'road']),
  I('train', 'Locomotive', 'tàu hỏa', 'tàu hỏa', 'vehicle', 'multi', 5, ['wheels']),
  I('airplane', 'Airplane', 'máy bay', 'máy bay', 'vehicle', 'multi', 5, ['fly', 'sky']),
  I('helicopter', 'Helicopter', 'máy bay trực thăng', 'trực thăng', 'vehicle', 'orange', 5, ['fly', 'sky']),
  I('rocket', 'Rocket', 'tên lửa', 'tên lửa', 'vehicle', 'multi', 5, ['fly', 'sky']),
  I('sailboat', 'Sailboat', 'thuyền buồm', 'thuyền', 'vehicle', 'multi', 4, ['swim', 'sea']),
  I('ship', 'Ship', 'tàu thủy', 'tàu thủy', 'vehicle', 'multi', 5, ['swim', 'sea']),

  // ---------- Đồ dùng ----------
  I('umbrella', 'Umbrella', 'cái ô', 'ô', 'thing', 'purple', 2, []),
  I('clock', 'Alarm clock', 'đồng hồ', 'đồng hồ', 'thing', 'red', 1, []),
  I('bulb', 'Light bulb', 'bóng đèn', 'đèn', 'thing', 'yellow', 1, []),
  I('battery', 'Battery', 'cục pin', 'pin', 'thing', 'green', 1, []),
  I('key', 'Key', 'chìa khóa', 'chìa khóa', 'thing', 'yellow', 1, []),
  I('scissors', 'Scissors', 'cái kéo', 'kéo', 'thing', 'multi', 1, []),
  I('pencil', 'Pencil', 'bút chì', 'bút chì', 'thing', 'orange', 1, []),
  I('book', 'Closed book', 'quyển sách', 'sách', 'thing', 'red', 1, []),
  I('backpack', 'Backpack', 'cái cặp', 'cặp', 'thing', 'multi', 2, []),
  I('toothbrush', 'Toothbrush', 'bàn chải đánh răng', 'bàn chải', 'thing', 'pink', 1, []),
  I('soap', 'Soap', 'bánh xà phòng', 'xà phòng', 'thing', 'pink', 1, []),
  I('bed', 'Bed', 'cái giường', 'giường', 'thing', 'blue', 4, []),
  I('chair', 'Chair', 'cái ghế', 'ghế', 'thing', 'brown', 3, []),
  I('house', 'House', 'ngôi nhà', 'nhà', 'thing', 'multi', 5, []),
  I('teapot', 'Teapot', 'cái ấm', 'ấm', 'thing', 'multi', 2, []),
  I('spoon', 'Spoon', 'cái thìa', 'thìa', 'thing', 'gray', 1, []),
  I('bucket', 'Bucket', 'cái xô', 'xô', 'thing', 'blue', 2, []),
  I('basket', 'Basket', 'cái giỏ', 'giỏ', 'thing', 'brown', 2, []),
  I('bell', 'Bell', 'cái chuông', 'chuông', 'thing', 'yellow', 1, ['music']),
  I('glasses', 'Glasses', 'cái kính', 'kính', 'thing', 'blue', 1, []),
  // Đồ vật có dạng hình rõ (T6 bậc 3, SPEC-v6 A.5)
  I('coin', 'Coin', 'đồng xu', 'đồng xu', 'thing', 'yellow', 1, ['shape']),
  I('window', 'Window', 'cửa sổ', 'cửa sổ', 'thing', 'multi', 3, ['shape']),
  I('flag', 'Triangular flag', 'lá cờ', 'cờ', 'thing', 'multi', 2, ['shape']),
  I('door', 'Door', 'cửa ra vào', 'cửa', 'thing', 'brown', 4, ['shape']),

  // ---------- Quần áo ----------
  I('tshirt', 'T-shirt', 'cái áo', 'áo', 'clothes', 'green', 2, []),
  I('dress', 'Dress', 'cái váy', 'váy', 'clothes', 'blue', 2, []),
  I('jeans', 'Jeans', 'cái quần', 'quần', 'clothes', 'blue', 2, []),
  I('socks', 'Socks', 'đôi tất', 'tất', 'clothes', 'multi', 1, []),
  I('cap', 'Billed cap', 'cái mũ', 'mũ', 'clothes', 'blue', 1, []),
  I('shoe', 'Running shoe', 'chiếc giày', 'giày', 'clothes', 'multi', 1, []),
  I('boot', 'Womans boot', 'đôi ủng', 'ủng', 'clothes', 'red', 1, []),
  I('gloves', 'Gloves', 'đôi găng tay', 'găng tay', 'clothes', 'purple', 1, []),

  // ---------- Thiên nhiên ----------
  I('sun', 'Sun with face', 'ông mặt trời', 'mặt trời', 'nature', 'yellow', 5, ['sky']),
  I('moon', 'Crescent moon', 'mặt trăng', 'mặt trăng', 'nature', 'yellow', 5, ['sky']),
  I('star', 'Star', 'ngôi sao', 'sao', 'nature', 'yellow', 5, ['sky']),
  I('cloud', 'Cloud', 'đám mây', 'mây', 'nature', 'white', 5, ['sky']),
  I('rainbow', 'Rainbow', 'cầu vồng', 'cầu vồng', 'nature', 'multi', 5, ['sky']),
  I('snowflake', 'Snowflake', 'bông tuyết', 'tuyết', 'nature', 'blue', 1, []),
  I('droplet', 'Droplet', 'giọt nước', 'nước', 'nature', 'blue', 1, []),
  I('flower', 'Cherry blossom', 'bông hoa', 'hoa', 'nature', 'pink', 1, []),
  I('sunflower', 'Sunflower', 'hoa hướng dương', 'hướng dương', 'nature', 'yellow', 2, []),
  I('tulip', 'Tulip', 'hoa tu-líp', 'tu-líp', 'nature', 'pink', 1, []),
  I('rose', 'Rose', 'hoa hồng', 'hoa hồng', 'nature', 'red', 1, []),
  I('leaf', 'Leaf fluttering in wind', 'chiếc lá', 'lá', 'nature', 'green', 1, []),
  I('maple', 'Maple leaf', 'lá phong', 'lá phong', 'nature', 'red', 1, []),
  // Trò Cái cân (SPEC-v6 B)
  I('rock', 'Rock', 'hòn đá', 'đá', 'nature', 'gray', 2, []),
  I('feather', 'Feather', 'lông vũ', 'lông vũ', 'nature', 'multi', 1, []),
  I('scale', 'Balance scale', 'cái cân', 'cân', 'thing', 'multi', 3, []),
  // Trò Cao – thấp (SPEC-v6 C): người đứng cả thân (hình khuôn mặt không dùng để so chiều cao)
  I('man', 'Man standing', 'chú', 'chú', 'people', 'multi', 4, []),
  I('woman', 'Woman standing', 'cô', 'cô', 'people', 'multi', 4, []),
  I('person', 'Person standing', 'bạn', 'bạn', 'people', 'multi', 4, []),
  // Bảng dấu thanh (SPEC-dau-thanh): thêm từ mang dấu ngã
  I('chopsticks', 'Chopsticks', 'đôi đũa', 'đũa', 'thing', 'multi', 1, []),
  I('goose', 'Goose', 'con ngỗng', 'ngỗng', 'animal', 'multi', 3, ['fly', 'swim']),
  I('wood', 'Wood', 'khúc gỗ', 'gỗ', 'nature', 'brown', 2, []),
  I('tree', 'Deciduous tree', 'cái cây', 'cây', 'nature', 'green', 5, []),
  I('pine', 'Evergreen tree', 'cây thông', 'cây thông', 'nature', 'green', 5, []),
  I('cactus', 'Cactus', 'cây xương rồng', 'xương rồng', 'nature', 'green', 3, []),
  I('seedling', 'Seedling', 'mầm cây', 'mầm cây', 'nature', 'green', 1, []),
  I('snowman', 'Snowman', 'người tuyết', 'người tuyết', 'nature', 'white', 3, []),
  I('shell', 'Spiral shell', 'vỏ ốc', 'vỏ ốc', 'nature', 'white', 1, ['sea']),
  I('coral', 'Coral', 'san hô', 'san hô', 'nature', 'orange', 2, ['sea']),

  // ---------- Người ----------
  I('baby', 'Baby', 'em bé', 'em bé', 'people', 'pink', 2, []),
  I('nurse', 'Health worker', 'cô y tá', 'y tá', 'people', 'white', 3, []),
  I('child', 'Child', 'bạn nhỏ', 'bạn nhỏ', 'people', 'yellow', 2, []),
  I('adult', 'Person', 'người lớn', 'người lớn', 'people', 'yellow', 3, []),
  I('elder', 'Older person', 'ông bà', 'ông bà', 'people', 'white', 3, []),

  // ---------- Câu chuyện thứ tự (trò Sắp thứ tự) ----------
  I('potted', 'Potted plant', 'chậu cây', 'chậu cây', 'nature', 'green', 2, []),
  I('sunrise', 'Sunrise', 'buổi sáng', 'bình minh', 'nature', 'multi', 5, ['sky']),
  I('sunset', 'Sunset', 'buổi chiều', 'hoàng hôn', 'nature', 'multi', 5, ['sky']),
  I('night', 'Night with stars', 'buổi tối', 'buổi tối', 'nature', 'multi', 5, ['sky']),
];

export const GROUPS = {
  animal: 'con vật', fruit: 'trái cây', veg: 'rau củ', food: 'đồ ăn', toy: 'đồ chơi',
  vehicle: 'xe cộ', thing: 'đồ dùng', clothes: 'quần áo', nature: 'thiên nhiên', people: 'người',
};
// 'multi' = hình nhiều màu / khó gọi một tên màu: các trò về màu KHÔNG dùng (đối chiếu bằng scripts/color-sheet.mjs).
export const COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'brown', 'white', 'black', 'gray', 'multi'];

const BY_ID = new Map(ITEMS.map((x) => [x.id, x]));
export const item = (id) => BY_ID.get(id);
export const imgSrc = (id) => `img/${id}.webp`;
/** Thẻ ảnh của một đồ vật (ảnh 3D). cls thêm lớp CSS (vd 'shadow' để thành bóng đen). */
export const itemImg = (id, cls = '') => `<img class="it ${cls}" src="${imgSrc(id)}" alt="" draggable="false">`;

// Các hình gần giống nhau, không được làm 2 lựa chọn khác nhau trong cùng một câu (SPEC mục 5).
export const LOOK_ALIKE = [
  ['apple', 'green-apple', 'tomato', 'cherries'], ['chicken', 'rooster', 'chick', 'hatching'], ['fish', 'tropical-fish', 'blowfish'],
  ['ball', 'basketball'], ['bear', 'teddy', 'panda', 'koala'], ['car', 'taxi', 'police-car'], ['truck', 'ambulance', 'fire-engine'],
  ['flower', 'tulip', 'rose', 'sunflower'], ['leaf', 'maple'], ['tree', 'pine'], ['watermelon', 'melon'], ['orange', 'mango', 'peach'],
  ['airplane', 'helicopter'], ['sailboat', 'ship'], ['candy', 'lollipop'], ['cake', 'cupcake'], ['shoe', 'boot'],
];
/** a và b có dễ nhầm với nhau không. */
export function lookAlike(a, b) {
  if (a === b) return true;
  return LOOK_ALIKE.some((g) => g.includes(a) && g.includes(b));
}

// Chữ cái tiếng Việt (SPEC 4.3) và chữ đầu của một từ (bỏ dấu thanh, giữ ă â ê ô ơ ư đ).
export const LETTERS = ['a', 'ă', 'â', 'b', 'c', 'd', 'đ', 'e', 'ê', 'g', 'h', 'i', 'k', 'l', 'm', 'n', 'o', 'ô', 'ơ', 'p', 'q', 'r', 's', 't', 'u', 'ư', 'v', 'x', 'y'];
const DIGRAPHS = ['ngh', 'ch', 'gh', 'gi', 'kh', 'ng', 'nh', 'ph', 'qu', 'th', 'tr'];
/** Bỏ dấu thanh (huyền, sắc, hỏi, ngã, nặng) nhưng giữ dấu mũ / trăng / móc. */
export const stripTone = (s) => s.normalize('NFD').replace(/[̣̀́̃̉]/g, '').normalize('NFC');
/** Chữ cái đầu của từ, hoặc null nếu từ bắt đầu bằng chữ ghép (ch, nh, ng…) — không dùng trong trò Chữ đầu tiên. */
export function firstLetter(word) {
  const w = stripTone(word.toLowerCase());
  if (DIGRAPHS.some((d) => w.startsWith(d))) return null;
  return LETTERS.includes(w[0]) ? w[0] : null;
}
