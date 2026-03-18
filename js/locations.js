/**
 * ============================================
 * Oyster Amusement Park - 城市记忆数据
 * ============================================
 *
 * 探索路径：南京 → 慕尼黑 → 柏林 → 巴黎 → 维也纳 → 哥本哈根 → 奥斯陆 → 特罗姆瑟 → 卡帕多奇亚 → 雅典 → 圣托里尼 → 巴塞罗那 → 里斯本 → 首尔 → 南京
 *
 * 在这里添加/修改你的城市回忆：
 * - name: 英文城市名
 * - chineseName: 中文城市名
 * - coordinates: [纬度, 经度]
 * - photos: 照片路径数组（放在 images/ 文件夹下）
 * - text: 你的文字回忆
 *
 * 只需修改 photos 和 text 即可更新内容！
 */

const locations = [
    {
        name: "Nanjing",
        chineseName: "南京",
        coordinates: [32.0603, 118.7969],
        photos: [
            "images/nanjing1.jpg",
            "images/nanjing2.jpg",
            "images/nanjing3.jpg",
            "images/nanjing4.jpg",
            "images/nanjing5.jpg"
        ],
        text: "春暖花开再相见..."
    },
    {
        name: "Munich",
        chineseName: "慕尼黑",
        coordinates: [48.1374, 11.5755],
        photos: [
            "images/munich1.jpg",
            "images/munich2.jpg",
            "images/munich3.jpg"
        ],
        text: "让我们在世界各处见面吧。"
    },
    {
        name: "Berlin",
        chineseName: "柏林",
        coordinates: [52.5200, 13.4050],
        photos: [
            "images/berlin1.jpg",
            "images/berlin2.jpg",
            "images/berlin3.jpg",
            "images/berlin4.jpg",
            "images/berlin5.jpg"
        ],
        text: "Have a good day ;-）"
    },
    {
        name: "Paris",
        chineseName: "巴黎",
        coordinates: [48.8566, 2.3522],
        photos: [
            "images/paris1.jpg",
            "images/paris2.JPG",
            "images/paris3.JPG",
            "images/paris4.JPG"
        ],
        text: "My love, we are now in Paris."
    },
    {
        name: "Vienna",
        chineseName: "维也纳",
        coordinates: [48.2082, 16.3738],
        photos: [
            "images/vienna1.JPG",
            "images/vienna2.JPG",
            "images/vienna3.JPG"
        ],
        text: "Before Sunrise"
    },
    {
        name: "Copenhagen",
        chineseName: "哥本哈根",
        coordinates: [55.6761, 12.5683],
        photos: [
            "images/copenhagen1.JPG",
            "images/copenhagen2.JPG",
            "images/copenhagen3.JPG",
            "images/copenhagen4.JPG",
            "images/copenhagen5.JPG",
            "images/copenhagen6.JPG"
        ],
        text: "童话继续生长...🫧"
    },
    {
        name: "Oslo",
        chineseName: "奥斯陆",
        coordinates: [59.9139, 10.7522],
        photos: [
            "images/oslo1.jpg",
            "images/oslo2.JPG",
            "images/oslo3.jpg",
            "images/oslo4.jpg",
            "images/oslo5.JPG"
        ],
        text: "太阳，太阳。"
    },
    {
        name: "Tromsø",
        chineseName: "特罗姆瑟",
        coordinates: [69.6492, 18.9553],
        photos: [
            "images/tromso1.jpg",
            "images/tromso2.jpg",
            "images/tromso3.jpg",
            "images/tromso4.jpg",
            "images/tromso5.jpg",
            "images/tromso6.jpg"
        ],
        text: "如此浪费掉2024的最后时刻。十二个愿望都实现了吗？"
    },
    {
        name: "Cappadocia",
        chineseName: "卡帕多奇亚",
        coordinates: [38.6431, 34.8289],
        photos: [
            "images/cappadocia1.JPG",
            "images/cappadocia2.JPG",
            "images/cappadocia3.JPG",
            "images/cappadocia4.JPG",
            "images/cappadocia5.JPG"
        ],
        text: "同时抓住日光和月光"
    },
    {
        name: "Athens",
        chineseName: "雅典",
        coordinates: [37.9838, 23.7275],
        photos: [
            "images/athens1.JPG",
            "images/athens2.JPG",
            "images/athens3.JPG",
            "images/athens4.JPG",
            "images/athens5.JPG",
            "images/athens6.JPG"
        ],
        text: "海鲜好吃酸奶好喝，frappe不好喝😋"
    },
    {
        name: "Santorini",
        chineseName: "圣托里尼",
        coordinates: [36.3932, 25.4615],
        photos: [
            "images/santorini1.JPG",
            "images/santorini2.JPG",
            "images/santorini3.JPG",
            "images/santorini4.JPG"
        ],
        text: "大胆地做梦吧，因为你正在一点一点实现它。"
    },
    {
        name: "Barcelona",
        chineseName: "巴塞罗那",
        coordinates: [41.3851, 2.1734],
        photos: [
            "images/barcelona1.JPG",
            "images/barcelona2.JPG",
            "images/barcelona3.JPG",
            "images/barcelona4.JPG"
        ],
        text: "Don't be jealous of Barcelona."
    },
    {
        name: "Lisbon",
        chineseName: "里斯本",
        coordinates: [38.7223, -9.1393],
        photos: [
            "images/lisbon1.JPG",
            "images/lisbon2.JPG",
            "images/lisbon3.JPG",
            "images/lisbon4.JPG"
        ],
        text: "即使重返某地，你依然可以随身携带宇宙。"
    },
    {
        name: "Seoul",
        chineseName: "首尔",
        coordinates: [37.5665, 126.9780],
        photos: [
            "images/seoul1.jpg",
            "images/seoul2.jpg",
            "images/seoul3.jpg",
            "images/seoul4.jpg",
            "images/seoul5.jpg",
            "images/seoul6.jpg"
        ],
        text: "last minute❄️和世界勇敢地交手吧！"
    }
];

// 导出供其他模块使用
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { locations };
}
