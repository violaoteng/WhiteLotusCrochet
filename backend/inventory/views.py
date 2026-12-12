from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework import status, permissions
from django.shortcuts import get_object_or_404
from accounts.permissions import IsShopAdmin

from .models import Yarn
from .serializers import YarnSerializer


@api_view(['GET', 'POST'])
@permission_classes([IsShopAdmin])
def yarn_list(request):
    """GET: list (supports ?search= &low_stock=1). POST: create. Admin only."""

    if request.method == 'GET':
        yarns = Yarn.objects.all()

        search = request.query_params.get('search')
        if search:
            from django.db.models import Q
            yarns = yarns.filter(
                Q(name__icontains=search)
                | Q(brand__icontains=search)
                | Q(colour__icontains=search)
            )

        if request.query_params.get('low_stock') == '1':
            yarns = [y for y in yarns if y.is_low_stock]
            return Response(YarnSerializer(yarns, many=True).data)

        return Response(YarnSerializer(yarns, many=True).data)

    serializer = YarnSerializer(data=request.data)
    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data, status=status.HTTP_201_CREATED)
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PATCH', 'DELETE'])
@permission_classes([IsShopAdmin])
def yarn_detail(request, pk):
    """GET/PATCH/DELETE a single yarn. Admin only."""

    yarn = get_object_or_404(Yarn, pk=pk)

    if request.method == 'GET':
        return Response(YarnSerializer(yarn).data)

    if request.method == 'PATCH':
        serializer = YarnSerializer(yarn, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # DELETE
    yarn.delete()
    return Response(status=status.HTTP_204_NO_CONTENT)
