#!/usr/bin/env python
"""
详细API测试脚本
"""
import requests
import json

BASE_URL = "http://127.0.0.1:8000/api"

def test_with_detail():
    """详细测试"""
    print("详细API测试\n")
    
    # 1. 登录
    print("1. 登录获取Token")
    response = requests.post(
        f"{BASE_URL}/users/login/",
        json={"phone": "13900139000", "password": "test123456"}
    )
    print(f"   状态码: {response.status_code}")
    print(f"   响应: {response.text[:500]}\n")
    
    if response.status_code != 200:
        print("登录失败，停止测试")
        return
    
    token = response.json()['data']['token']
    headers = {"Authorization": f"Bearer {token}"}
    
    # 2. 测试作者端 - 获取书籍列表
    print("2. 作者端 - 获取书籍列表")
    response = requests.get(f"{BASE_URL}/books/author/books/", headers=headers)
    print(f"   状态码: {response.status_code}")
    print(f"   响应: {response.text[:500]}\n")
    
    # 3. 测试作者端 - 创建书籍
    print("3. 作者端 - 创建书籍")
    response = requests.post(
        f"{BASE_URL}/books/author/books/",
        json={"title": "测试书籍", "category": "科幻"},
        headers=headers
    )
    print(f"   状态码: {response.status_code}")
    print(f"   响应: {response.text[:500]}\n")
    
    # 4. 测试管理员端 - 获取仪表盘
    print("4. 管理员端 - 获取仪表盘")
    response = requests.get(f"{BASE_URL}/books/admin/dashboard/", headers=headers)
    print(f"   状态码: {response.status_code}")
    print(f"   响应: {response.text[:500]}\n")
    
    # 5. 测试管理员端 - 获取用户列表
    print("5. 管理员端 - 获取用户列表")
    response = requests.get(f"{BASE_URL}/books/admin/users/", headers=headers)
    print(f"   状态码: {response.status_code}")
    print(f"   响应: {response.text[:500]}\n")
    
    # 6. 测试敏感词 - 添加敏感词
    print("6. 敏感词 - 添加敏感词")
    response = requests.post(
        f"{BASE_URL}/social/sensitive/words/",
        json={"word": "测试敏感词"},
        headers=headers
    )
    print(f"   状态码: {response.status_code}")
    print(f"   响应: {response.text[:500]}\n")
    
    # 7. 测试敏感词 - 检测
    print("7. 敏感词 - 检测")
    response = requests.post(
        f"{BASE_URL}/social/sensitive/check/",
        json={"content": "这是一段正常内容"},
        headers=headers
    )
    print(f"   状态码: {response.status_code}")
    print(f"   响应: {response.text[:500]}\n")

if __name__ == "__main__":
    test_with_detail()
