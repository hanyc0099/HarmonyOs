#!/usr/bin/env python3
"""
下载书籍封面和用户头像，并更新数据库
"""

import os
import sys
import django
import requests
import random

# 设置 Django 环境
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
django.setup()

from django.db import transaction
from users.models import User
from books.models import Book, Journal

MEDIA_ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'media')
BOOKS_DIR = os.path.join(MEDIA_ROOT, 'books')
AVATARS_DIR = os.path.join(MEDIA_ROOT, 'avatars')
JOURNALS_DIR = os.path.join(MEDIA_ROOT, 'journals')

os.makedirs(BOOKS_DIR, exist_ok=True)
os.makedirs(AVATARS_DIR, exist_ok=True)
os.makedirs(JOURNALS_DIR, exist_ok=True)

BOOK_COVERS = {
    '三体': 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&h=400&fit=crop',
    '百年孤独': 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=300&h=400&fit=crop',
    '活着': 'https://images.unsplash.com/photo-1512820790803-83ca734da794?w=300&h=400&fit=crop',
    '围城': 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=400&fit=crop',
    '红楼梦': 'https://images.unsplash.com/photo-1535905557558-afc4877a26fc?w=300&h=400&fit=crop',
    '西游记': 'https://images.unsplash.com/photo-1519681393784-d120267933ba?w=300&h=400&fit=crop',
    '哈利波特': 'https://images.unsplash.com/photo-1618666012174-83b441c0bc76?w=300&h=400&fit=crop',
    '指环王': 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?w=300&h=400&fit=crop',
}

AVATAR_IMAGES = [
    'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1599566150163-29194dcabd36?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1527980965255-d3b416303d12?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&h=200&fit=crop',
    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
]

JOURNAL_COVERS = {
    '科幻前沿': 'https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=200&h=200&fit=crop',
    '人文书单': 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop',
    '新锐作家': 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=200&h=200&fit=crop',
}

def download_image(url, filepath):
    """下载图片到指定路径"""
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
        }
        response = requests.get(url, headers=headers, timeout=30)
        if response.status_code == 200:
            with open(filepath, 'wb') as f:
                f.write(response.content)
            return True
    except Exception as e:
        print(f"下载失败 {url}: {e}")
    return False

def update_book_covers():
    """更新书籍封面"""
    print("=" * 50)
    print("开始更新书籍封面")
    print("=" * 50)
    
    for title, url in BOOK_COVERS.items():
        try:
            book = Book.objects.filter(title=title).first()
            if book:
                # 下载封面图片
                filename = f"{title}.jpg"
                filepath = os.path.join(BOOKS_DIR, filename)
                
                if download_image(url, filepath):
                    # 更新数据库
                    book.cover = f"books/{filename}"
                    book.save()
                    print(f"✓ 已更新《{title}》封面")
                else:
                    print(f"✗ 下载《{title}》封面失败")
            else:
                print(f"✗ 未找到书籍《{title}》")
        except Exception as e:
            print(f"✗ 更新《{title}》失败: {e}")

def update_user_avatars():
    """更新用户头像"""
    print("\n" + "=" * 50)
    print("开始更新用户头像")
    print("=" * 50)
    
    # 获取没有头像的用户
    users_without_avatar = User.objects.filter(avatar__isnull=True) | User.objects.filter(avatar='')
    
    for i, user in enumerate(users_without_avatar):
        try:
            # 随机选择一个头像
            url = AVATAR_IMAGES[i % len(AVATAR_IMAGES)]
            filename = f"avatar_{user.id}.jpg"
            filepath = os.path.join(AVATARS_DIR, filename)
            
            if download_image(url, filepath):
                # 更新数据库
                user.avatar = f"avatars/{filename}"
                user.save()
                print(f"✓ 已更新用户 {user.nickname or user.phone} 的头像")
            else:
                print(f"✗ 下载用户 {user.nickname or user.phone} 头像失败")
        except Exception as e:
            print(f"✗ 更新用户 {user.nickname or user.phone} 头像失败: {e}")

def update_journal_covers():
    """更新期刊封面"""
    print("\n" + "=" * 50)
    print("开始更新期刊封面")
    print("=" * 50)
    
    for title, url in JOURNAL_COVERS.items():
        try:
            journal = Journal.objects.filter(title=title).first()
            if journal:
                filename = f"{title}.jpg"
                filepath = os.path.join(JOURNALS_DIR, filename)
                
                if download_image(url, filepath):
                    journal.cover = f"journals/{filename}"
                    journal.save()
                    print(f"✓ 已更新《{title}》封面")
                else:
                    print(f"✗ 下载《{title}》封面失败")
            else:
                print(f"✗ 未找到期刊《{title}》")
        except Exception as e:
            print(f"✗ 更新《{title}》失败: {e}")

def main():
    print("开始更新媒体文件...")
    
    update_book_covers()
    update_user_avatars()
    update_journal_covers()
    
    print("\n" + "=" * 50)
    print("媒体文件更新完成！")
    print("=" * 50)

if __name__ == '__main__':
    main()
