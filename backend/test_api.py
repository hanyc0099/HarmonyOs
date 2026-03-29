#!/usr/bin/env python
"""
API测试脚本
"""
import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

# 存储测试用的token和用户信息
test_data = {
    'author_token': None,
    'admin_token': None,
    'user_token': None,
    'book_id': None,
    'chapter_id': None,
}

def print_result(test_name, success, response=None, error=None):
    """打印测试结果"""
    status = "✅ 通过" if success else "❌ 失败"
    print(f"{status} - {test_name}")
    if response and not success:
        print(f"   响应: {response.text[:200]}")
    if error:
        print(f"   错误: {error}")
    print()

def test_login(phone, password, role_name):
    """测试登录"""
    url = f"{BASE_URL}/users/login/"
    data = {"phone": phone, "password": password}
    
    try:
        response = requests.post(url, json=data)
        if response.status_code == 200:
            result = response.json()
            if result.get('code') == 200:
                token = result['data']['token']
                print_result(f"{role_name}登录", True)
                return token
        print_result(f"{role_name}登录", False, response)
        return None
    except Exception as e:
        print_result(f"{role_name}登录", False, error=str(e))
        return None

def test_author_apis():
    """测试作者端API"""
    print("=" * 50)
    print("测试作者端API")
    print("=" * 50)
    
    if not test_data['author_token']:
        print("跳过作者端测试（无token）\n")
        return
    
    headers = {"Authorization": f"Bearer {test_data['author_token']}"}
    
    # 1. 获取作者书籍列表
    try:
        response = requests.get(f"{BASE_URL}/books/author/books/", headers=headers)
        print_result("获取作者书籍列表", response.status_code == 200, response)
    except Exception as e:
        print_result("获取作者书籍列表", False, error=str(e))
    
    # 2. 创建书籍
    try:
        data = {
            "title": "测试书籍",
            "category": "科幻",
            "description": "这是一本测试书籍",
            "is_serial": True
        }
        response = requests.post(f"{BASE_URL}/books/author/books/", json=data, headers=headers)
        if response.status_code == 200:
            result = response.json()
            if result.get('code') == 200:
                test_data['book_id'] = result['data']['id']
        print_result("创建书籍", response.status_code == 200, response)
    except Exception as e:
        print_result("创建书籍", False, error=str(e))
    
    # 3. 获取书籍详情
    if test_data['book_id']:
        try:
            response = requests.get(
                f"{BASE_URL}/books/author/books/{test_data['book_id']}/", 
                headers=headers
            )
            print_result("获取书籍详情", response.status_code == 200, response)
        except Exception as e:
            print_result("获取书籍详情", False, error=str(e))
    
    # 4. 创建章节
    if test_data['book_id']:
        try:
            data = {
                "title": "第一章 测试章节",
                "content": "这是测试章节的内容，" * 50,
                "order_num": 1
            }
            response = requests.post(
                f"{BASE_URL}/books/author/books/{test_data['book_id']}/chapters/",
                json=data,
                headers=headers
            )
            if response.status_code == 200:
                result = response.json()
                if result.get('code') == 200:
                    test_data['chapter_id'] = result['data']['id']
            print_result("创建章节", response.status_code == 200, response)
        except Exception as e:
            print_result("创建章节", False, error=str(e))
    
    # 5. 获取章节列表
    if test_data['book_id']:
        try:
            response = requests.get(
                f"{BASE_URL}/books/author/books/{test_data['book_id']}/chapters/",
                headers=headers
            )
            print_result("获取章节列表", response.status_code == 200, response)
        except Exception as e:
            print_result("获取章节列表", False, error=str(e))
    
    # 6. 获取作者统计数据
    try:
        response = requests.get(f"{BASE_URL}/books/author/stats/", headers=headers)
        print_result("获取作者统计数据", response.status_code == 200, response)
    except Exception as e:
        print_result("获取作者统计数据", False, error=str(e))

def test_admin_apis():
    """测试管理员端API"""
    print("=" * 50)
    print("测试管理员端API")
    print("=" * 50)
    
    if not test_data['admin_token']:
        print("跳过管理员端测试（无token）\n")
        return
    
    headers = {"Authorization": f"Bearer {test_data['admin_token']}"}
    
    # 1. 获取仪表盘统计
    try:
        response = requests.get(f"{BASE_URL}/books/admin/dashboard/", headers=headers)
        print_result("获取仪表盘统计", response.status_code == 200, response)
    except Exception as e:
        print_result("获取仪表盘统计", False, error=str(e))
    
    # 2. 获取书籍列表
    try:
        response = requests.get(f"{BASE_URL}/books/admin/books/", headers=headers)
        print_result("获取管理员书籍列表", response.status_code == 200, response)
    except Exception as e:
        print_result("获取管理员书籍列表", False, error=str(e))
    
    # 3. 获取用户列表
    try:
        response = requests.get(f"{BASE_URL}/books/admin/users/", headers=headers)
        print_result("获取用户列表", response.status_code == 200, response)
    except Exception as e:
        print_result("获取用户列表", False, error=str(e))
    
    # 4. 获取作家申请列表
    try:
        response = requests.get(f"{BASE_URL}/books/admin/author-applies/", headers=headers)
        print_result("获取作家申请列表", response.status_code == 200, response)
    except Exception as e:
        print_result("获取作家申请列表", False, error=str(e))
    
    # 5. 获取举报列表
    try:
        response = requests.get(f"{BASE_URL}/books/admin/reports/", headers=headers)
        print_result("获取举报列表", response.status_code == 200, response)
    except Exception as e:
        print_result("获取举报列表", False, error=str(e))
    
    # 6. 获取内容审核列表
    try:
        response = requests.get(f"{BASE_URL}/books/admin/content/?type=note", headers=headers)
        print_result("获取内容审核列表", response.status_code == 200, response)
    except Exception as e:
        print_result("获取内容审核列表", False, error=str(e))

def test_sensitive_word_apis():
    """测试敏感词API"""
    print("=" * 50)
    print("测试敏感词API")
    print("=" * 50)
    
    if not test_data['admin_token']:
        print("跳过敏感词测试（无token）\n")
        return
    
    headers = {"Authorization": f"Bearer {test_data['admin_token']}"}
    
    # 1. 添加敏感词
    try:
        data = {"word": "测试敏感词"}
        response = requests.post(f"{BASE_URL}/social/sensitive/words/", json=data, headers=headers)
        print_result("添加敏感词", response.status_code == 200, response)
    except Exception as e:
        print_result("添加敏感词", False, error=str(e))
    
    # 2. 获取敏感词列表
    try:
        response = requests.get(f"{BASE_URL}/social/sensitive/words/", headers=headers)
        print_result("获取敏感词列表", response.status_code == 200, response)
    except Exception as e:
        print_result("获取敏感词列表", False, error=str(e))
    
    # 3. 检测敏感词
    try:
        data = {"content": "这是一段包含测试敏感词的内容"}
        response = requests.post(f"{BASE_URL}/social/sensitive/check/", json=data, headers=headers)
        print_result("检测敏感词", response.status_code == 200, response)
    except Exception as e:
        print_result("检测敏感词", False, error=str(e))

def main():
    """主函数"""
    print("\n" + "=" * 50)
    print("开始API测试")
    print("=" * 50 + "\n")
    
    # 1. 测试普通用户登录
    print("第一步：登录获取Token\n")
    test_data['user_token'] = test_login("13900139000", "test123456", "普通用户")
    
    # 如果没有普通用户token，尝试注册
    if not test_data['user_token']:
        print("尝试注册新用户...")
        try:
            response = requests.post(
                f"{BASE_URL}/users/register/",
                json={"phone": "13700137000", "password": "test123456"}
            )
            if response.status_code == 200:
                result = response.json()
                if result.get('code') == 200:
                    test_data['user_token'] = result['data']['token']
                    print_result("用户注册", True)
        except Exception as e:
            print_result("用户注册", False, error=str(e))
    
    # 使用普通用户token作为作者token（需要手动修改用户role为author）
    test_data['author_token'] = test_data['user_token']
    
    # 2. 测试作者端API
    test_author_apis()
    
    # 3. 测试管理员端API（使用普通用户token，会返回403，这是预期的）
    test_data['admin_token'] = test_data['user_token']
    test_admin_apis()
    
    # 4. 测试敏感词API
    test_sensitive_word_apis()
    
    print("=" * 50)
    print("测试完成")
    print("=" * 50)

if __name__ == "__main__":
    main()
