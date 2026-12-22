/* 自编模拟卷算法题 · 原答案的编译与边界测试 */
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#define CAP 100
typedef int Elem;
typedef struct { Elem data[CAP]; int length; } SqList;
typedef struct Node { Elem data; struct Node *next; } Node;
typedef struct BT { Elem data; struct BT *left, *right; } BT;
static Node *make(Elem x) {
    Node *p = malloc(sizeof *p);
    if (p) { p->data = x; p->next = NULL; }
    return p;
}
void destroy(Node *p) {
    while (p) {
        Node *next = p->next;
        free(p);
        p = next;
    }
}
Node *build_head(const Elem a[], int n) {
    Node *L = make(0);
    if (!L) return NULL;
    for (int i = 0; i < n; ++i) {
        Node *p = make(a[i]);
        if (!p) { destroy(L); return NULL; }
        p->next = L->next;
        L->next = p;
    }
    return L;
}

Node *build_tail(const Elem a[], int n) {
    Node *L = make(0), *r = L;
    if (!L) return NULL;
    for (int i = 0; i < n; ++i) {
        Node *p = make(a[i]);
        if (!p) { destroy(L); return NULL; }
        r->next = p;
        r = p;
    }
    return L;
}
static bool a_merge(const SqList *A,const SqList *B,SqList *C){
if (A->length+B->length>CAP) return false;
int i=0,j=0,k=0;
while (i<A->length && j<B->length) {
    if (A->data[i]<=B->data[j]) C->data[k++]=A->data[i++];
    else C->data[k++]=B->data[j++];
}
while (i<A->length) C->data[k++]=A->data[i++];
while (j<B->length) C->data[k++]=B->data[j++];
C->length=k;
return true;
}
int leaf_x(const BT *t, int x) {
    if (!t) return 0;
    if (!t->left && !t->right) return t->data==x;
    return leaf_x(t->left,x)+leaf_x(t->right,x);
}
int erase_first(Node *head, int x) {
    if (!head) return 0;
    Node *p=head;
    while (p->next && p->next->data!=x) p=p->next;
    if (!p->next) return 0;
    Node *q=p->next;
    p->next=q->next;
    free(q);
    return 1;
}
int height_one(const BT *p, int *cnt) {
    if (!p) { *cnt=0; return 0; }
    int a,b;
    int l=height_one(p->left, &a);
    int r=height_one(p->right, &b);
    *cnt=a+b+((p->left==NULL)!=(p->right==NULL));
    return 1+(l>r?l:r);
}

int main(void){
    SqList a={{1,6,12},3},b={{2,4,5,7},4},c={{0},0},ea=a,eb=b,empty={{0},0};
    const int valid[]={1,2,4,5,6,7,12};
    assert(a_merge(&a,&b,&c) && c.length==7);
    for(int i=0;i<7;i++)assert(c.data[i]==valid[i]);
    for(int i=0;i<a.length;i++)assert(a.data[i]==ea.data[i]);
    for(int i=0;i<b.length;i++)assert(b.data[i]==eb.data[i]);
    assert(a_merge(&a,&empty,&c) && c.length==3 && c.data[2]==12);
    assert(a_merge(&empty,&b,&c) && c.length==4 && c.data[3]==7);
    assert(a_merge(&empty,&empty,&c) && c.length==0);
    a.length=CAP-1; c.length=3;
    assert(!a_merge(&a,&b,&c) && c.length==3);
    a.length=CAP;
    assert(a_merge(&a,&empty,&c) && c.length==CAP);
    BT p={2,NULL,NULL},q={2,NULL,NULL},r={3,&p,NULL},s={2,&r,&q};
    assert(!leaf_x(NULL,2)&&leaf_x(&p,2)==1&&leaf_x(&s,2)==2&&!leaf_x(&s,3));
    int k=99;
    assert(!height_one(NULL,&k) && k==0);
    assert(height_one(&q,&k)==1 && k==0);
    assert(height_one(&s,&k)==3 && k==1);
    BT extra={1,NULL,&s};
    assert(height_one(&extra,&k)==4 && k==2);
    int arr[]={9,9,4,5};
    Node *h=build_tail(arr,4);
    assert(h && !erase_first(NULL,9) && !erase_first(h,10));
    Node *second=h->next->next;
    assert(erase_first(h,9) && h->next==second && h->next->data==9);
    assert(erase_first(h,4)&&erase_first(h,5)&&erase_first(h,9));
    assert(h->next==NULL&&!erase_first(h,9));
    destroy(h);
    puts("Paper A18 A19 B18 B19: PASS");
    return 0;
}
