// 中国城市数据（省市区+城市编号）
// 数据格式：{ code: 城市编号, name: 名称, province: 省份, city: 城市 }

export interface CityItem {
  code: string;
  name: string;
  province: string;
  city: string;
  fullName: string; // 完整名称，如"重庆市万州区"
}

// 城市数据列表
export const CITY_DATA: CityItem[] = [
  // 北京市
  { code: '110101', name: '东城区', province: '北京市', city: '北京市', fullName: '北京市东城区' },
  { code: '110102', name: '西城区', province: '北京市', city: '北京市', fullName: '北京市西城区' },
  { code: '110105', name: '朝阳区', province: '北京市', city: '北京市', fullName: '北京市朝阳区' },
  { code: '110106', name: '丰台区', province: '北京市', city: '北京市', fullName: '北京市丰台区' },
  { code: '110107', name: '石景山区', province: '北京市', city: '北京市', fullName: '北京市石景山区' },
  { code: '110108', name: '海淀区', province: '北京市', city: '北京市', fullName: '北京市海淀区' },
  { code: '110109', name: '门头沟区', province: '北京市', city: '北京市', fullName: '北京市门头沟区' },
  { code: '110111', name: '房山区', province: '北京市', city: '北京市', fullName: '北京市房山区' },
  { code: '110112', name: '通州区', province: '北京市', city: '北京市', fullName: '北京市通州区' },
  { code: '110113', name: '顺义区', province: '北京市', city: '北京市', fullName: '北京市顺义区' },
  { code: '110114', name: '昌平区', province: '北京市', city: '北京市', fullName: '北京市昌平区' },
  { code: '110115', name: '大兴区', province: '北京市', city: '北京市', fullName: '北京市大兴区' },
  
  // 上海市
  { code: '310101', name: '黄浦区', province: '上海市', city: '上海市', fullName: '上海市黄浦区' },
  { code: '310104', name: '徐汇区', province: '上海市', city: '上海市', fullName: '上海市徐汇区' },
  { code: '310105', name: '长宁区', province: '上海市', city: '上海市', fullName: '上海市长宁区' },
  { code: '310106', name: '静安区', province: '上海市', city: '上海市', fullName: '上海市静安区' },
  { code: '310107', name: '普陀区', province: '上海市', city: '上海市', fullName: '上海市普陀区' },
  { code: '310109', name: '虹口区', province: '上海市', city: '上海市', fullName: '上海市虹口区' },
  { code: '310110', name: '杨浦区', province: '上海市', city: '上海市', fullName: '上海市杨浦区' },
  { code: '310112', name: '闵行区', province: '上海市', city: '上海市', fullName: '上海市闵行区' },
  { code: '310113', name: '宝山区', province: '上海市', city: '上海市', fullName: '上海市宝山区' },
  { code: '310114', name: '嘉定区', province: '上海市', city: '上海市', fullName: '上海市嘉定区' },
  { code: '310115', name: '浦东新区', province: '上海市', city: '上海市', fullName: '上海市浦东新区' },
  { code: '310116', name: '金山区', province: '上海市', city: '上海市', fullName: '上海市金山区' },
  { code: '310117', name: '松江区', province: '上海市', city: '上海市', fullName: '上海市松江区' },
  { code: '310118', name: '青浦区', province: '上海市', city: '上海市', fullName: '上海市青浦区' },
  
  // 重庆市
  { code: '500101', name: '万州区', province: '重庆市', city: '重庆市', fullName: '重庆市万州区' },
  { code: '500102', name: '涪陵区', province: '重庆市', city: '重庆市', fullName: '重庆市涪陵区' },
  { code: '500103', name: '渝中区', province: '重庆市', city: '重庆市', fullName: '重庆市渝中区' },
  { code: '500104', name: '大渡口区', province: '重庆市', city: '重庆市', fullName: '重庆市大渡口区' },
  { code: '500105', name: '江北区', province: '重庆市', city: '重庆市', fullName: '重庆市江北区' },
  { code: '500106', name: '沙坪坝区', province: '重庆市', city: '重庆市', fullName: '重庆市沙坪坝区' },
  { code: '500107', name: '九龙坡区', province: '重庆市', city: '重庆市', fullName: '重庆市九龙坡区' },
  { code: '500108', name: '南岸区', province: '重庆市', city: '重庆市', fullName: '重庆市南岸区' },
  { code: '500109', name: '北碚区', province: '重庆市', city: '重庆市', fullName: '重庆市北碚区' },
  { code: '500110', name: '綦江区', province: '重庆市', city: '重庆市', fullName: '重庆市綦江区' },
  { code: '500111', name: '大足区', province: '重庆市', city: '重庆市', fullName: '重庆市大足区' },
  { code: '500112', name: '渝北区', province: '重庆市', city: '重庆市', fullName: '重庆市渝北区' },
  { code: '500113', name: '巴南区', province: '重庆市', city: '重庆市', fullName: '重庆市巴南区' },
  
  // 广东省
  { code: '440103', name: '荔湾区', province: '广东省', city: '广州市', fullName: '广州市荔湾区' },
  { code: '440104', name: '越秀区', province: '广东省', city: '广州市', fullName: '广州市越秀区' },
  { code: '440105', name: '海珠区', province: '广东省', city: '广州市', fullName: '广州市海珠区' },
  { code: '440106', name: '天河区', province: '广东省', city: '广州市', fullName: '广州市天河区' },
  { code: '440111', name: '白云区', province: '广东省', city: '广州市', fullName: '广州市白云区' },
  { code: '440112', name: '黄埔区', province: '广东省', city: '广州市', fullName: '广州市黄埔区' },
  { code: '440113', name: '番禺区', province: '广东省', city: '广州市', fullName: '广州市番禺区' },
  { code: '440114', name: '花都区', province: '广东省', city: '广州市', fullName: '广州市花都区' },
  { code: '440115', name: '南沙区', province: '广东省', city: '广州市', fullName: '广州市南沙区' },
  { code: '440303', name: '罗湖区', province: '广东省', city: '深圳市', fullName: '深圳市罗湖区' },
  { code: '440304', name: '福田区', province: '广东省', city: '深圳市', fullName: '深圳市福田区' },
  { code: '440305', name: '南山区', province: '广东省', city: '深圳市', fullName: '深圳市南山区' },
  { code: '440306', name: '宝安区', province: '广东省', city: '深圳市', fullName: '深圳市宝安区' },
  { code: '440307', name: '龙岗区', province: '广东省', city: '深圳市', fullName: '深圳市龙岗区' },
  { code: '440308', name: '盐田区', province: '广东省', city: '深圳市', fullName: '深圳市盐田区' },
  { code: '440309', name: '龙华区', province: '广东省', city: '深圳市', fullName: '深圳市龙华区' },
  { code: '440310', name: '坪山区', province: '广东省', city: '深圳市', fullName: '深圳市坪山区' },
  
  // 浙江省
  { code: '330102', name: '上城区', province: '浙江省', city: '杭州市', fullName: '杭州市上城区' },
  { code: '330105', name: '拱墅区', province: '浙江省', city: '杭州市', fullName: '杭州市拱墅区' },
  { code: '330106', name: '西湖区', province: '浙江省', city: '杭州市', fullName: '杭州市西湖区' },
  { code: '330108', name: '滨江区', province: '浙江省', city: '杭州市', fullName: '杭州市滨江区' },
  { code: '330109', name: '萧山区', province: '浙江省', city: '杭州市', fullName: '杭州市萧山区' },
  { code: '330110', name: '余杭区', province: '浙江省', city: '杭州市', fullName: '杭州市余杭区' },
  { code: '330111', name: '富阳区', province: '浙江省', city: '杭州市', fullName: '杭州市富阳区' },
  { code: '330203', name: '海曙区', province: '浙江省', city: '宁波市', fullName: '宁波市海曙区' },
  { code: '330205', name: '江北区', province: '浙江省', city: '宁波市', fullName: '宁波市江北区' },
  { code: '330206', name: '北仑区', province: '浙江省', city: '宁波市', fullName: '宁波市北仑区' },
  { code: '330211', name: '镇海区', province: '浙江省', city: '宁波市', fullName: '宁波市镇海区' },
  { code: '330212', name: '鄞州区', province: '浙江省', city: '宁波市', fullName: '宁波市鄞州区' },
  
  // 江苏省
  { code: '320102', name: '玄武区', province: '江苏省', city: '南京市', fullName: '南京市玄武区' },
  { code: '320104', name: '秦淮区', province: '江苏省', city: '南京市', fullName: '南京市秦淮区' },
  { code: '320105', name: '建邺区', province: '江苏省', city: '南京市', fullName: '南京市建邺区' },
  { code: '320106', name: '鼓楼区', province: '江苏省', city: '南京市', fullName: '南京市鼓楼区' },
  { code: '320111', name: '浦口区', province: '江苏省', city: '南京市', fullName: '南京市浦口区' },
  { code: '320113', name: '栖霞区', province: '江苏省', city: '南京市', fullName: '南京市栖霞区' },
  { code: '320114', name: '雨花台区', province: '江苏省', city: '南京市', fullName: '南京市雨花台区' },
  { code: '320115', name: '江宁区', province: '江苏省', city: '南京市', fullName: '南京市江宁区' },
  { code: '320505', name: '虎丘区', province: '江苏省', city: '苏州市', fullName: '苏州市虎丘区' },
  { code: '320506', name: '吴中区', province: '江苏省', city: '苏州市', fullName: '苏州市吴中区' },
  { code: '320507', name: '相城区', province: '江苏省', city: '苏州市', fullName: '苏州市相城区' },
  { code: '320508', name: '姑苏区', province: '江苏省', city: '苏州市', fullName: '苏州市姑苏区' },
  { code: '320509', name: '吴江区', province: '江苏省', city: '苏州市', fullName: '苏州市吴江区' },
  
  // 四川省
  { code: '510104', name: '锦江区', province: '四川省', city: '成都市', fullName: '成都市锦江区' },
  { code: '510105', name: '青羊区', province: '四川省', city: '成都市', fullName: '成都市青羊区' },
  { code: '510106', name: '金牛区', province: '四川省', city: '成都市', fullName: '成都市金牛区' },
  { code: '510107', name: '武侯区', province: '四川省', city: '成都市', fullName: '成都市武侯区' },
  { code: '510108', name: '成华区', province: '四川省', city: '成都市', fullName: '成都市成华区' },
  { code: '510112', name: '龙泉驿区', province: '四川省', city: '成都市', fullName: '成都市龙泉驿区' },
  { code: '510113', name: '青白江区', province: '四川省', city: '成都市', fullName: '成都市青白江区' },
  { code: '510114', name: '新都区', province: '四川省', city: '成都市', fullName: '成都市新都区' },
  { code: '510115', name: '温江区', province: '四川省', city: '成都市', fullName: '成都市温江区' },
  { code: '510116', name: '双流区', province: '四川省', city: '成都市', fullName: '成都市双流区' },
  { code: '510117', name: '郫都区', province: '四川省', city: '成都市', fullName: '成都市郫都区' },
  
  // 湖北省
  { code: '420102', name: '江岸区', province: '湖北省', city: '武汉市', fullName: '武汉市江岸区' },
  { code: '420103', name: '江汉区', province: '湖北省', city: '武汉市', fullName: '武汉市江汉区' },
  { code: '420104', name: '硚口区', province: '湖北省', city: '武汉市', fullName: '武汉市硚口区' },
  { code: '420105', name: '汉阳区', province: '湖北省', city: '武汉市', fullName: '武汉市汉阳区' },
  { code: '420106', name: '武昌区', province: '湖北省', city: '武汉市', fullName: '武汉市武昌区' },
  { code: '420107', name: '青山区', province: '湖北省', city: '武汉市', fullName: '武汉市青山区' },
  { code: '420111', name: '洪山区', province: '湖北省', city: '武汉市', fullName: '武汉市洪山区' },
  { code: '420112', name: '东西湖区', province: '湖北省', city: '武汉市', fullName: '武汉市东西湖区' },
  
  // 湖南省
  { code: '430102', name: '芙蓉区', province: '湖南省', city: '长沙市', fullName: '长沙市芙蓉区' },
  { code: '430103', name: '天心区', province: '湖南省', city: '长沙市', fullName: '长沙市天心区' },
  { code: '430104', name: '岳麓区', province: '湖南省', city: '长沙市', fullName: '长沙市岳麓区' },
  { code: '430105', name: '开福区', province: '湖南省', city: '长沙市', fullName: '长沙市开福区' },
  { code: '430111', name: '雨花区', province: '湖南省', city: '长沙市', fullName: '长沙市雨花区' },
  { code: '430112', name: '望城区', province: '湖南省', city: '长沙市', fullName: '长沙市望城区' },
  
  // 陕西省
  { code: '610102', name: '新城区', province: '陕西省', city: '西安市', fullName: '西安市新城区' },
  { code: '610103', name: '碑林区', province: '陕西省', city: '西安市', fullName: '西安市碑林区' },
  { code: '610104', name: '莲湖区', province: '陕西省', city: '西安市', fullName: '西安市莲湖区' },
  { code: '610111', name: '灞桥区', province: '陕西省', city: '西安市', fullName: '西安市灞桥区' },
  { code: '610112', name: '未央区', province: '陕西省', city: '西安市', fullName: '西安市未央区' },
  { code: '610113', name: '雁塔区', province: '陕西省', city: '西安市', fullName: '西安市雁塔区' },
  { code: '610114', name: '阎良区', province: '陕西省', city: '西安市', fullName: '西安市阎良区' },
  { code: '610115', name: '临潼区', province: '陕西省', city: '西安市', fullName: '西安市临潼区' },
  { code: '610116', name: '长安区', province: '陕西省', city: '西安市', fullName: '西安市长安区' },
  
  // 山东省
  { code: '370102', name: '历下区', province: '山东省', city: '济南市', fullName: '济南市历下区' },
  { code: '370103', name: '市中区', province: '山东省', city: '济南市', fullName: '济南市市中区' },
  { code: '370104', name: '槐荫区', province: '山东省', city: '济南市', fullName: '济南市槐荫区' },
  { code: '370105', name: '天桥区', province: '山东省', city: '济南市', fullName: '济南市天桥区' },
  { code: '370112', name: '历城区', province: '山东省', city: '济南市', fullName: '济南市历城区' },
  { code: '370113', name: '长清区', province: '山东省', city: '济南市', fullName: '济南市长清区' },
  { code: '370202', name: '市南区', province: '山东省', city: '青岛市', fullName: '青岛市市南区' },
  { code: '370203', name: '市北区', province: '山东省', city: '青岛市', fullName: '青岛市市北区' },
  { code: '370211', name: '黄岛区', province: '山东省', city: '青岛市', fullName: '青岛市黄岛区' },
  { code: '370212', name: '崂山区', province: '山东省', city: '青岛市', fullName: '青岛市崂山区' },
  { code: '370213', name: '李沧区', province: '山东省', city: '青岛市', fullName: '青岛市李沧区' },
  { code: '370214', name: '城阳区', province: '山东省', city: '青岛市', fullName: '青岛市城阳区' },
  
  // 河南省
  { code: '410102', name: '中原区', province: '河南省', city: '郑州市', fullName: '郑州市中原区' },
  { code: '410103', name: '二七区', province: '河南省', city: '郑州市', fullName: '郑州市二七区' },
  { code: '410104', name: '管城回族区', province: '河南省', city: '郑州市', fullName: '郑州市管城回族区' },
  { code: '410105', name: '金水区', province: '河南省', city: '郑州市', fullName: '郑州市金水区' },
  { code: '410106', name: '上街区', province: '河南省', city: '郑州市', fullName: '郑州市上街区' },
  { code: '410108', name: '惠济区', province: '河南省', city: '郑州市', fullName: '郑州市惠济区' },
  
  // 福建省
  { code: '350102', name: '鼓楼区', province: '福建省', city: '福州市', fullName: '福州市鼓楼区' },
  { code: '350103', name: '台江区', province: '福建省', city: '福州市', fullName: '福州市台江区' },
  { code: '350104', name: '仓山区', province: '福建省', city: '福州市', fullName: '福州市仓山区' },
  { code: '350105', name: '马尾区', province: '福建省', city: '福州市', fullName: '福州市马尾区' },
  { code: '350111', name: '晋安区', province: '福建省', city: '福州市', fullName: '福州市晋安区' },
  { code: '350203', name: '思明区', province: '福建省', city: '厦门市', fullName: '厦门市思明区' },
  { code: '350205', name: '海沧区', province: '福建省', city: '厦门市', fullName: '厦门市海沧区' },
  { code: '350206', name: '湖里区', province: '福建省', city: '厦门市', fullName: '厦门市湖里区' },
  { code: '350211', name: '集美区', province: '福建省', city: '厦门市', fullName: '厦门市集美区' },
  { code: '350212', name: '同安区', province: '福建省', city: '厦门市', fullName: '厦门市同安区' },
  { code: '350213', name: '翔安区', province: '福建省', city: '厦门市', fullName: '厦门市翔安区' },
  
  // 天津市
  { code: '120101', name: '和平区', province: '天津市', city: '天津市', fullName: '天津市和平区' },
  { code: '120102', name: '河东区', province: '天津市', city: '天津市', fullName: '天津市河东区' },
  { code: '120103', name: '河西区', province: '天津市', city: '天津市', fullName: '天津市河西区' },
  { code: '120104', name: '南开区', province: '天津市', city: '天津市', fullName: '天津市南开区' },
  { code: '120105', name: '河北区', province: '天津市', city: '天津市', fullName: '天津市河北区' },
  { code: '120106', name: '红桥区', province: '天津市', city: '天津市', fullName: '天津市红桥区' },
  { code: '120110', name: '东丽区', province: '天津市', city: '天津市', fullName: '天津市东丽区' },
  { code: '120111', name: '西青区', province: '天津市', city: '天津市', fullName: '天津市西青区' },
  { code: '120112', name: '津南区', province: '天津市', city: '天津市', fullName: '天津市津南区' },
  { code: '120113', name: '北辰区', province: '天津市', city: '天津市', fullName: '天津市北辰区' },
  { code: '120114', name: '武清区', province: '天津市', city: '天津市', fullName: '天津市武清区' },
  { code: '120115', name: '宝坻区', province: '天津市', city: '天津市', fullName: '天津市宝坻区' },
  
  // 辽宁省
  { code: '210102', name: '和平区', province: '辽宁省', city: '沈阳市', fullName: '沈阳市和平区' },
  { code: '210103', name: '沈河区', province: '辽宁省', city: '沈阳市', fullName: '沈阳市沈河区' },
  { code: '210104', name: '大东区', province: '辽宁省', city: '沈阳市', fullName: '沈阳市大东区' },
  { code: '210105', name: '皇姑区', province: '辽宁省', city: '沈阳市', fullName: '沈阳市皇姑区' },
  { code: '210106', name: '铁西区', province: '辽宁省', city: '沈阳市', fullName: '沈阳市铁西区' },
  { code: '210111', name: '苏家屯区', province: '辽宁省', city: '沈阳市', fullName: '沈阳市苏家屯区' },
  { code: '210112', name: '浑南区', province: '辽宁省', city: '沈阳市', fullName: '沈阳市浑南区' },
  { code: '210113', name: '沈北新区', province: '辽宁省', city: '沈阳市', fullName: '沈阳市沈北新区' },
  { code: '210202', name: '中山区', province: '辽宁省', city: '大连市', fullName: '大连市中山区' },
  { code: '210203', name: '西岗区', province: '辽宁省', city: '大连市', fullName: '大连市西岗区' },
  { code: '210204', name: '沙河口区', province: '辽宁省', city: '大连市', fullName: '大连市沙河口区' },
  { code: '210211', name: '甘井子区', province: '辽宁省', city: '大连市', fullName: '大连市甘井子区' },
  { code: '210212', name: '旅顺口区', province: '辽宁省', city: '大连市', fullName: '大连市旅顺口区' },
  { code: '210213', name: '金州区', province: '辽宁省', city: '大连市', fullName: '大连市金州区' },
];

// 根据城市编号获取城市信息
export const getCityByCode = (code: string): CityItem | undefined => {
  return CITY_DATA.find(city => city.code === code);
};

// 根据名称搜索城市
export const searchCities = (keyword: string): CityItem[] => {
  if (!keyword.trim()) return CITY_DATA;
  const lowerKeyword = keyword.toLowerCase();
  return CITY_DATA.filter(city => 
    city.fullName.toLowerCase().includes(lowerKeyword) ||
    city.name.toLowerCase().includes(lowerKeyword) ||
    city.city.toLowerCase().includes(lowerKeyword) ||
    city.province.toLowerCase().includes(lowerKeyword)
  );
};

// 获取所有省份
export const getProvinces = (): string[] => {
  const provinces = new Set(CITY_DATA.map(city => city.province));
  return Array.from(provinces);
};

// 根据省份获取城市
export const getCitiesByProvince = (province: string): CityItem[] => {
  return CITY_DATA.filter(city => city.province === province);
};
