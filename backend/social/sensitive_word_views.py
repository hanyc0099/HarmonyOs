"""
敏感词检测API
"""
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated, AllowAny
from rest_framework import status
from .models import SensitiveWord
import re


class SensitiveWordCheckView(APIView):
    """敏感词检测"""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        content = request.data.get('content', '')

        if not content:
            return Response({
                'code': 400,
                'message': '内容不能为空'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 获取所有敏感词
        sensitive_words = SensitiveWord.objects.values_list('word', flat=True)

        # 检测敏感词
        found_words = []
        for word in sensitive_words:
            if word in content:
                found_words.append(word)

        if found_words:
            return Response({
                'code': 400,
                'message': '内容包含敏感词',
                'data': {
                    'has_sensitive': True,
                    'words': found_words
                }
            })

        return Response({
            'code': 200,
            'message': '检测通过',
            'data': {
                'has_sensitive': False,
                'words': []
            }
        })


class SensitiveWordListView(APIView):
    """敏感词列表（管理员）"""
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限访问'
            }, status=status.HTTP_403_FORBIDDEN)

        words = SensitiveWord.objects.all().order_by('-created_at')

        result = [{
            'id': word.id,
            'word': word.word,
            'created_at': word.created_at.strftime('%Y-%m-%d'),
        } for word in words]

        return Response({
            'code': 200,
            'data': result
        })

    def post(self, request):
        """添加敏感词"""
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限操作'
            }, status=status.HTTP_403_FORBIDDEN)

        word = request.data.get('word', '').strip()

        if not word:
            return Response({
                'code': 400,
                'message': '敏感词不能为空'
            }, status=status.HTTP_400_BAD_REQUEST)

        # 检查是否已存在
        if SensitiveWord.objects.filter(word=word).exists():
            return Response({
                'code': 400,
                'message': '该敏感词已存在'
            }, status=status.HTTP_400_BAD_REQUEST)

        SensitiveWord.objects.create(word=word)

        return Response({
            'code': 200,
            'message': '添加成功'
        })


class SensitiveWordDeleteView(APIView):
    """删除敏感词"""
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        if request.user.role != 'admin':
            return Response({
                'code': 403,
                'message': '无权限操作'
            }, status=status.HTTP_403_FORBIDDEN)

        try:
            word = SensitiveWord.objects.get(pk=pk)
            word.delete()
            return Response({
                'code': 200,
                'message': '删除成功'
            })
        except SensitiveWord.DoesNotExist:
            return Response({
                'code': 404,
                'message': '敏感词不存在'
            }, status=status.HTTP_404_NOT_FOUND)
