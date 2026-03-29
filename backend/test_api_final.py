#!/usr/bin/env python
"""
完整API测试脚本（使用正确角色的用户）
"""
import requests

BASE_URL = "http://127.0.0.1:8000/api"

def login(phone, password):
    """登录获取token"""
    response = requests.post(
        f"{BASE_URL}/users/login/",
        json={"phone": phone, "password": password}
    )
    if response.status_code == 200:
        return response.json()['data']['token']
    return None

def test_api(name, method, url, headers=None, data=None, expected_code=200):
    """测试API并打印结果"""
    try:
        if method == "GET":
            response = requests.get(url, headers=headers)
        elif method == "POST":
            response = requests.post(url, json=data, headers=headers)
        elif method == "PUT":
            response = requests.put(url, json=data, headers=headers)
        elif method == "DELETE":
            response = requests.delete(url, headers=headers)
        else:
            print(f"❌ {name} - 不支持的HTTP方法")
            return None
        
        success = response.status_code == expected_code
        status = "✅" if success else "❌"
        print(f"{status} {name} - 状态码: {response.status_code}")
        
        if not success:
            print(f"   响应: {response.text[:200]}")
        
        return response.json() if success else None
    except Exception as e:
        print(f"❌ {name} - 错误: {str(e)}")
        return None

def main():
    print("=" * 60)
    print("API功能测试")
    print("=" * 60)
    
    # 1. 登录获取各角色token
    print("\n【1. 登录获取Token】")
    admin_token = login("admin001", "admin123")
    author_token = login("author001", "author123")
    user_token = login("user001", "user123")
    
    print(f"   管理员Token: {'✅ 获取成功' if admin_token else '❌ 失败'}")
    print(f"   作者Token: {'✅ 获取成功' if author_token else '❌ 失败'}")
    print(f"   普通用户Token: {'✅ 获取成功' if user_token else '❌ 失败'}")
    
    if not admin_token or not author_token:
        print("\n关键Token获取失败，停止测试")
        return
    
    admin_headers = {"Authorization": f"Bearer {admin_token}"}
    author_headers = {"Authorization": f"Bearer {author_token}"}
    
    # 2. 测试作者端API
    print("\n" + "=" * 60)
    print("【2. 作者端API测试】")
    print("=" * 60)
    
    # 获取书籍列表
    test_api("获取作者书籍列表", "GET", f"{BASE_URL}/books/author/books/", author_headers)
    
    # 创建书籍
    book_result = test_api("创建书籍", "POST", f"{BASE_URL}/books/author/books/", 
                          author_headers, {"title": "测试科幻小说", "category": "科幻", "description": "这是一本测试书籍"})
    book_id = book_result['data']['id'] if book_result else None
    
    if book_id:
        # 获取书籍详情
        test_api("获取书籍详情", "GET", f"{BASE_URL}/books/author/books/{book_id}/", author_headers)
        
        # 创建章节
        chapter_result = test_api("创建章节", "POST", f"{BASE_URL}/books/author/books/{book_id}/chapters/",
                                 author_headers, {"title": "第一章 开篇", "content": "这是第一章的内容..." * 20})
        chapter_id = chapter_result['data']['id'] if chapter_result else None
        
        if chapter_id:
            # 获取章节列表
            test_api("获取章节列表", "GET", f"{BASE_URL}/books/author/books/{book_id}/chapters/", author_headers)
            
            # 获取章节详情
            test_api("获取章节详情", "GET", f"{BASE_URL}/books/author/books/{book_id}/chapters/{chapter_id}/", author_headers)
            
            # 更新章节
            test_api("更新章节", "PUT", f"{BASE_URL}/books/author/books/{book_id}/chapters/{chapter_id}/",
                    author_headers, {"title": "第一章 修改后的标题", "content": "修改后的内容..." * 20})
    
    # 获取作者统计
    test_api("获取作者统计数据", "GET", f"{BASE_URL}/books/author/stats/", author_headers)
    
    # 3. 测试管理员端API
    print("\n" + "=" * 60)
    print("【3. 管理员端API测试】")
    print("=" * 60)
    
    # 仪表盘统计
    test_api("获取仪表盘统计", "GET", f"{BASE_URL}/books/admin/dashboard/", admin_headers)
    
    # 书籍列表
    test_api("获取管理员书籍列表", "GET", f"{BASE_URL}/books/admin/books/", admin_headers)
    
    # 用户列表
    test_api("获取用户列表", "GET", f"{BASE_URL}/books/admin/users/", admin_headers)
    
    # 作家申请列表
    test_api("获取作家申请列表", "GET", f"{BASE_URL}/books/admin/author-applies/", admin_headers)
    
    # 举报列表
    test_api("获取举报列表", "GET", f"{BASE_URL}/books/admin/reports/", admin_headers)
    
    # 内容审核列表
    test_api("获取内容审核列表(笔记)", "GET", f"{BASE_URL}/books/admin/content/?type=note", admin_headers)
    test_api("获取内容审核列表(评论)", "GET", f"{BASE_URL}/books/admin/content/?type=comment", admin_headers)
    
    # 如果有待审核的书籍，测试审核功能
    if book_id:
        # 审核通过
        test_api("审核书籍-通过", "POST", f"{BASE_URL}/books/admin/books/{book_id}/audit/",
                admin_headers, {"action": "approve"})
    
    # 4. 测试敏感词API
    print("\n" + "=" * 60)
    print("【4. 敏感词API测试】")
    print("=" * 60)
    
    # 添加敏感词
    test_api("添加敏感词", "POST", f"{BASE_URL}/social/sensitive/words/",
            admin_headers, {"word": "违规词"})
    
    # 获取敏感词列表
    test_api("获取敏感词列表", "GET", f"{BASE_URL}/social/sensitive/words/", admin_headers)
    
    # 检测敏感词 - 正常内容
    test_api("检测敏感词(正常)", "POST", f"{BASE_URL}/social/sensitive/check/",
            author_headers, {"content": "这是一段正常的内容"})
    
    # 检测敏感词 - 包含敏感词
    result = test_api("检测敏感词(含敏感词)", "POST", f"{BASE_URL}/social/sensitive/check/",
                     author_headers, {"content": "这段内容包含违规词"})
    
    # 5. 测试权限控制
    print("\n" + "=" * 60)
    print("【5. 权限控制测试】")
    print("=" * 60)
    
    # 普通用户访问作者端（应该403）
    user_headers = {"Authorization": f"Bearer {user_token}"}
    test_api("普通用户访问作者端(应403)", "GET", f"{BASE_URL}/books/author/books/", 
            user_headers, expected_code=403)
    
    # 普通用户访问管理端（应该403）
    test_api("普通用户访问管理端(应403)", "GET", f"{BASE_URL}/books/admin/dashboard/", 
            user_headers, expected_code=403)
    
    # 作者访问管理端（应该403）
    test_api("作者访问管理端(应403)", "GET", f"{BASE_URL}/books/admin/dashboard/", 
            author_headers, expected_code=403)
    
    print("\n" + "=" * 60)
    print("API测试完成")
    print("=" * 60)

if __name__ == "__main__":
    main()
