import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app import create_app
from models import db, User, Spot, Route, RouteItem, Comment

app = create_app()


def seed():
    with app.app_context():
        db.drop_all()
        db.create_all()

        admin = User(username='admin', email='admin@travel.com', role='admin')
        admin.set_password('admin123')
        db.session.add(admin)

        user1 = User(username='user1', email='user1@travel.com', role='user')
        user1.set_password('user123')
        db.session.add(user1)

        db.session.flush()

        spots_data = [
            {
                'name': '故宫',
                'description': '北京故宫是中国明清两代的皇家宫殿，旧称紫禁城，是世界上现存规模最大、保存最为完整的木质结构古建筑之一。',
                'location': '北京',
                'category': '历史古迹',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Forbidden+City+Beijing+imperial+palace+golden+roofs+red+walls&image_size=landscape_16_9',
                'rating': 4.9,
                'latitude': 39.9163,
                'longitude': 116.3972
            },
            {
                'name': '长城',
                'description': '万里长城是中国古代的军事防御工程，是世界文化遗产，被誉为世界七大奇迹之一。',
                'location': '北京',
                'category': '历史古迹',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Great+Wall+of+China+mountains+majestic&image_size=landscape_16_9',
                'rating': 4.8,
                'latitude': 40.4319,
                'longitude': 116.5704
            },
            {
                'name': '西湖',
                'description': '杭州西湖以其秀丽的湖光山色和众多的名胜古迹而闻名中外，是中国著名的旅游胜地。',
                'location': '杭州',
                'category': '自然风光',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=West+Lake+Hangzhou+peaceful+water+willow+trees&image_size=landscape_16_9',
                'rating': 4.7,
                'latitude': 30.2590,
                'longitude': 120.1388
            },
            {
                'name': '兵马俑',
                'description': '秦始皇兵马俑博物馆是中国最大的古代军事博物馆，被誉为世界第八大奇迹。',
                'location': '西安',
                'category': '历史古迹',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Terracotta+Warriors+Xian+ancient+clay+soldiers&image_size=landscape_16_9',
                'rating': 4.8,
                'latitude': 34.3842,
                'longitude': 109.2785
            },
            {
                'name': '张家界',
                'description': '张家界国家森林公园以其独特的石英砂岩峰林地貌闻名于世，是电影《阿凡达》的取景地。',
                'location': '张家界',
                'category': '自然风光',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Zhangjiajie+stone+pillars+mountains+fog&image_size=landscape_16_9',
                'rating': 4.7,
                'latitude': 29.3249,
                'longitude': 110.4343
            },
            {
                'name': '九寨沟',
                'description': '九寨沟以翠海、叠瀑、彩林、雪峰、藏情为特色，被誉为"人间仙境"。',
                'location': '阿坝',
                'category': '自然风光',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Jiuzhaigou+colorful+lake+turquoise+water+forest&image_size=landscape_16_9',
                'rating': 4.9,
                'latitude': 33.2600,
                'longitude': 103.9200
            },
            {
                'name': '黄山',
                'description': '黄山以奇松、怪石、云海、温泉四绝著称于世，有"五岳归来不看山，黄山归来不看岳"之名。',
                'location': '黄山',
                'category': '自然风光',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Huangshan+Yellow+Mountain+pine+trees+cloud+sea&image_size=landscape_16_9',
                'rating': 4.8,
                'latitude': 30.1375,
                'longitude': 118.1694
            },
            {
                'name': '丽江古城',
                'description': '丽江古城是一座风景秀丽、历史悠久和文化灿烂的名城，也是中国罕见的保存相当完好的少数民族古城。',
                'location': '丽江',
                'category': '古镇风情',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Lijiang+ancient+town+cobblestone+streets+traditional+architecture&image_size=landscape_16_9',
                'rating': 4.5,
                'latitude': 26.8721,
                'longitude': 100.2299
            },
            {
                'name': '鼓浪屿',
                'description': '鼓浪屿是厦门最大的一个卫星岛，因海西南有海蚀洞受浪潮冲击，声如擂鼓而得名。',
                'location': '厦门',
                'category': '海岛风光',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Gulangyu+island+Fujian+colonial+buildings+ocean+view&image_size=landscape_16_9',
                'rating': 4.6,
                'latitude': 24.4480,
                'longitude': 118.0710
            },
            {
                'name': '布达拉宫',
                'description': '布达拉宫是藏传佛教的圣地，也是世界上海拔最高的宫殿，坐落于西藏拉萨市区西北玛布日山上。',
                'location': '拉萨',
                'category': '历史古迹',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Potala+Palace+Tibet+blue+sky+majestic+white+red+building&image_size=landscape_16_9',
                'rating': 4.9,
                'latitude': 29.6557,
                'longitude': 91.1172
            },
            {
                'name': '颐和园',
                'description': '颐和园是中国现存规模最大、保存最完整的皇家园林，被誉为"皇家园林博物馆"。',
                'location': '北京',
                'category': '历史古迹',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Summer+Palace+Beijing+Kunming+Lake+marble+boat&image_size=landscape_16_9',
                'rating': 4.6,
                'latitude': 39.9999,
                'longitude': 116.2755
            },
            {
                'name': '外滩',
                'description': '上海外滩位于黄浦江畔，是上海最著名的景观之一，汇集了各种风格的建筑群。',
                'location': '上海',
                'category': '城市地标',
                'image_url': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=Shanghai+Bund+night+skyline+Huangpu+River+lights&image_size=landscape_16_9',
                'rating': 4.5,
                'latitude': 31.2400,
                'longitude': 121.4900
            }
        ]

        spots = []
        for s in spots_data:
            spot = Spot(**s)
            db.session.add(spot)
            spots.append(spot)

        db.session.flush()

        routes_data = [
            {
                'title': '北京经典三日游',
                'description': '感受千年古都的历史底蕴，从故宫到长城，体验中华文明的博大精深。',
                'user_id': user1.id,
                'status': 'approved',
                'duration': '3天2晚',
                'budget': '3000-5000元',
                'items': [
                    {'spot_id': spots[0].id, 'day_number': 1, 'order_index': 1, 'start_time': '08:30', 'end_time': '12:00', 'note': '建议提前网上预约门票，从午门进入'},
                    {'spot_id': spots[10].id, 'day_number': 1, 'order_index': 2, 'start_time': '13:30', 'end_time': '17:00', 'note': '从东宫门进入，可乘船游昆明湖'},
                    {'spot_id': spots[1].id, 'day_number': 2, 'order_index': 1, 'start_time': '07:00', 'end_time': '15:00', 'note': '建议去慕田峪长城，人少景美，带足水和食物'},
                    {'spot_id': spots[11].id, 'day_number': 3, 'order_index': 1, 'start_time': '09:00', 'end_time': '12:00', 'note': '外滩观景平台拍照，逛南京路步行街'}
                ]
            },
            {
                'title': '西安历史文化深度游',
                'description': '走进十三朝古都，探寻秦始皇兵马俑的千年秘密，感受大唐盛世的辉煌。',
                'user_id': user1.id,
                'status': 'approved',
                'duration': '2天1晚',
                'budget': '2000-3500元',
                'items': [
                    {'spot_id': spots[3].id, 'day_number': 1, 'order_index': 1, 'start_time': '08:00', 'end_time': '12:00', 'note': '一号坑最壮观，建议请讲解员'},
                    {'spot_id': spots[3].id, 'day_number': 1, 'order_index': 2, 'start_time': '13:30', 'end_time': '16:00', 'note': '铜车马展厅不容错过'},
                    {'spot_id': spots[3].id, 'day_number': 2, 'order_index': 1, 'start_time': '09:00', 'end_time': '11:30', 'note': '华清池温泉与历史结合'}
                ]
            },
            {
                'title': '西南秘境探索之旅',
                'description': '从九寨沟的五彩池到张家界的奇峰异石，领略中国西南最壮美的自然风光。',
                'user_id': user1.id,
                'status': 'approved',
                'duration': '5天4晚',
                'budget': '5000-8000元',
                'items': [
                    {'spot_id': spots[5].id, 'day_number': 1, 'order_index': 1, 'start_time': '08:00', 'end_time': '17:00', 'note': '全天游览九寨沟，五花海和珍珠滩瀑布必看'},
                    {'spot_id': spots[5].id, 'day_number': 2, 'order_index': 1, 'start_time': '07:30', 'end_time': '12:00', 'note': '长海和五彩池上午光线最佳'},
                    {'spot_id': spots[4].id, 'day_number': 3, 'order_index': 1, 'start_time': '08:00', 'end_time': '17:00', 'note': '天门山玻璃栈道刺激壮观'},
                    {'spot_id': spots[4].id, 'day_number': 4, 'order_index': 1, 'start_time': '08:00', 'end_time': '15:00', 'note': '金鞭溪徒步，袁家界阿凡达取景地'},
                    {'spot_id': spots[6].id, 'day_number': 5, 'order_index': 1, 'start_time': '07:00', 'end_time': '16:00', 'note': '登光明顶看日出云海，体力好可走西海大峡谷'}
                ]
            },
            {
                'title': '江南水乡风情游',
                'description': '漫步西湖畔，感受诗画江南的独特韵味。',
                'user_id': user1.id,
                'status': 'pending',
                'duration': '2天1晚',
                'budget': '1500-2500元',
                'items': [
                    {'spot_id': spots[2].id, 'day_number': 1, 'order_index': 1, 'start_time': '09:00', 'end_time': '12:00', 'note': '断桥残雪、三潭印月'},
                    {'spot_id': spots[2].id, 'day_number': 1, 'order_index': 2, 'start_time': '14:00', 'end_time': '17:00', 'note': '灵隐寺祈福，飞来峰石刻'}
                ]
            }
        ]

        routes = []
        for r in routes_data:
            items_data = r.pop('items')
            route = Route(**r)
            db.session.add(route)
            db.session.flush()
            routes.append(route)

            for item_data in items_data:
                item = RouteItem(route_id=route.id, **item_data)
                db.session.add(item)

        db.session.flush()

        comments_data = [
            {'route_id': routes[0].id, 'user_id': user1.id, 'content': '北京三日游路线规划得很好，每个景点时间安排合理！'},
            {'route_id': routes[0].id, 'user_id': admin.id, 'content': '故宫建议预留更多时间，真的很值得慢慢逛。'},
            {'route_id': routes[1].id, 'user_id': user1.id, 'content': '兵马俑太震撼了！讲解员非常必要，不然看不出门道。'},
            {'route_id': routes[2].id, 'user_id': admin.id, 'content': '九寨沟和张家界的搭配太绝了，自然风光的极致体验！'},
            {'route_id': routes[2].id, 'user_id': user1.id, 'content': '五天的行程比较紧凑，建议体力一般的可以适当放慢节奏。'}
        ]

        for c in comments_data:
            comment = Comment(**c)
            db.session.add(comment)

        db.session.commit()
        print('Database seeded successfully!')
        print(f'  Users: {User.query.count()}')
        print(f'  Spots: {Spot.query.count()}')
        print(f'  Routes: {Route.query.count()}')
        print(f'  RouteItems: {RouteItem.query.count()}')
        print(f'  Comments: {Comment.query.count()}')


if __name__ == '__main__':
    seed()
