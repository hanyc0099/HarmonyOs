#!/usr/bin/env python
"""
创建测试用户脚本
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
django.setup()

from users.models import User

def create_test_users():
    """创建测试用户"""
    
    # 1. 创建管理员
    admin_phone = "admin001"
    if not User.objects.filter(phone=admin_phone).exists():
        admin = User.objects.create_user(
            phone=admin_phone,
            password="admin123",
            nickname="管理员",
            role="admin",
            is_staff=True
        )
        print(f"✅ 管理员创建成功: {admin_phone}")
    else:
        print(f"✓ 管理员已存在: {admin_phone}")
    
    # 2. 创建作者
    author_phone = "author001"
    if not User.objects.filter(phone=author_phone).exists():
        author = User.objects.create_user(
            phone=author_phone,
            password="author123",
            nickname="测试作家",
            role="author"
        )
        print(f"✅ 作者创建成功: {author_phone}")
    else:
        print(f"✓ 作者已存在: {author_phone}")
    
    # 3. 创建普通用户
    user_phone = "user001"
    if not User.objects.filter(phone=user_phone).exists():
        user = User.objects.create_user(
            phone=user_phone,
            password="user123",
            nickname="普通用户",
            role="user"
        )
        print(f"✅ 普通用户创建成功: {user_phone}")
    else:
        print(f"✓ 普通用户已存在: {user_phone}")
    
    print("\n测试用户创建完成！")
    print("管理员: admin001 / admin123")
    print("作者: author001 / author123")
    print("普通用户: user001 / user123")

if __name__ == "__main__":
    create_test_users()
