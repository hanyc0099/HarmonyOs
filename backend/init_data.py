#!/usr/bin/env python3
"""
初始化测试数据脚本
"""
import os
import sys
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'backend.settings')
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
django.setup()

from users.models import User
from books.models import Book, Chapter, Journal
from social.models import Note, BookGroup


def init_users():
    """初始化用户数据"""
    print('初始化用户...')

    # 创建测试用户
    users_data = [
        {'phone': '13800138000', 'password': '123456', 'nickname': '书虫小明'},
        {'phone': '13800138001', 'password': '123456', 'nickname': '夜读者'},
        {'phone': '13800138002', 'password': '123456', 'nickname': '顾念'},
        {'phone': '13800138003', 'password': '123456', 'nickname': '白鹿'},
        {'phone': '13800138004', 'password': '123456', 'nickname': '江辞'},
    ]

    for data in users_data:
        user, created = User.objects.get_or_create(
            phone=data['phone'],
            defaults={'nickname': data['nickname']}
        )
        if created:
            user.set_password(data['password'])
            user.save()
            print(f'  创建用户: {data["nickname"]}')
        else:
            print(f'  用户已存在: {data["nickname"]}')


def init_books():
    """初始化书籍数据"""
    print('\n初始化书籍...')

    # 获取第一个用户作为作者
    author = User.objects.first()
    if not author:
        print('  没有可用作者，请先创建用户')
        return

    books_data = [
        {'title': '星河之上', 'category': '科幻', 'description': '一部宏大的科幻史诗'},
        {'title': '山海异志', 'category': '玄幻', 'description': '东方玄幻经典'},
        {'title': '烟雨江南', 'category': '历史', 'description': '江南风物描写如画'},
        {'title': '深夜书店', 'category': '现实', 'description': '温暖治愈的现实题材'},
        {'title': '光年以外', 'category': '科幻', 'description': '探索宇宙的奥秘'},
        {'title': '云端漫步', 'category': '言情', 'description': '浪漫爱情故事'},
    ]

    for data in books_data:
        book, created = Book.objects.get_or_create(
            title=data['title'],
            defaults={
                'author': author,
                'category': data['category'],
                'description': data['description'],
                'status': 'published',
                'read_count': 10000 + hash(data['title']) % 90000
            }
        )
        if created:
            print(f'  创建书籍: {data["title"]}')
            # 创建章节
            for i in range(1, 11):
                Chapter.objects.get_or_create(
                    book=book,
                    order_num=i,
                    defaults={
                        'title': f'第{i}章',
                        'content': f'这是《{book.title}》的第{i}章内容...',
                        'status': 'published'
                    }
                )
        else:
            print(f'  书籍已存在: {data["title"]}')


def init_journals():
    """初始化期刊数据"""
    print('\n初始化期刊...')

    author = User.objects.first()
    if not author:
        return

    journals_data = [
        {
            'title': '科幻前沿',
            'description': '每周精选科幻短篇',
            'cover': 'journals/科幻前沿.jpg'
        },
        {
            'title': '人文书单',
            'description': '编辑推荐人文好书',
            'cover': 'journals/人文书单.jpg'
        },
        {
            'title': '新锐作家',
            'description': '发现优质新人作者',
            'cover': 'journals/新锐作家.jpg'
        },
    ]

    for data in journals_data:
        journal, created = Journal.objects.get_or_create(
            title=data['title'],
            defaults={
                'creator': author,
                'description': data['description'],
                'cover': data['cover'],
                'status': 'active'
            }
        )
        if created:
            print(f'  创建期刊: {data["title"]}')
        else:
            print(f'  期刊已存在: {data["title"]}')


def init_notes():
    """初始化笔记数据"""
    print('\n初始化笔记...')

    users = list(User.objects.all())
    if not users:
        return

    notes_data = [
        {'content': '第三章的宇宙观构建太震撼了，作者对物理学的理解远超一般科幻作家，强烈推荐！', 'type': 'note'},
        {'content': '世界观宏大，人物塑造立体，是近年来玄幻类最有深度的作品之一。', 'type': 'review'},
        {'content': '历史细节考究，江南风物描写如画，读来如身临其境。', 'type': 'note'},
        {'content': '现实主义题材写得很温暖，每个角色都有自己的故事，治愈系好书。', 'type': 'note'},
        {'content': '求推荐：喜欢硬科幻，看完《三体》，有没有类似风格的好书？', 'type': 'post'},
        {'content': '有没有历史架空类的好书推荐？要求文笔好、考据严谨。', 'type': 'post'},
    ]

    for i, data in enumerate(notes_data):
        user = users[i % len(users)]
        note, created = Note.objects.get_or_create(
            user=user,
            content=data['content'][:20],
            defaults={
                'content': data['content'],
                'type': data['type'],
                'like_count': 10 + i * 20,
                'comment_count': 5 + i * 5
            }
        )
        if created:
            print(f'  创建笔记: {data["content"][:20]}...')


def init_groups():
    """初始化读书小组"""
    print('\n初始化读书小组...')

    users = list(User.objects.all())
    books = list(Book.objects.all())

    if not users or not books:
        return

    groups_data = [
        {'name': '科幻迷俱乐部', 'book_index': 0},
        {'name': '玄幻书友会', 'book_index': 1},
        {'name': '历史爱好者联盟', 'book_index': 2},
        {'name': '现实文学小组', 'book_index': 3},
    ]

    for data in groups_data:
        creator = users[0]
        book = books[data['book_index']] if data['book_index'] < len(books) else None

        group, created = BookGroup.objects.get_or_create(
            name=data['name'],
            defaults={
                'creator': creator,
                'book_id': book.id if book else None,
                'member_count': 10 + hash(data['name']) % 90
            }
        )
        if created:
            print(f'  创建小组: {data["name"]}')
        else:
            print(f'  小组已存在: {data["name"]}')


def main():
    print('=' * 50)
    print('初始化测试数据')
    print('=' * 50)

    init_users()
    init_books()
    init_journals()
    init_notes()
    init_groups()

    print('\n' + '=' * 50)
    print('初始化完成！')
    print('=' * 50)
    print('\n测试账号:')
    print('  手机号: 13800138000')
    print('  密码: 123456')


if __name__ == '__main__':
    main()
