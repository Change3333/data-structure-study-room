/* 数据结构 · 照片 F08 第 6 至 10 题 | C11
   使用教材的位序约定。顺序表第 1 个元素在 data[0]，
   单链表有哑头结点，二叉树按层数计高。可直接编译执行文末自测。
   加 -DDS_NO_TEST 即可只编译函数。在答卷上按题意写需要的函数即可。
*/
#include <assert.h>
#include <stdio.h>
#include <stdlib.h>
#include <stdbool.h>
#define CAP 100
typedef int Elem;
typedef struct { Elem data[CAP]; int length; } SqList;
typedef struct Node { Elem data; struct Node *next; } Node;
typedef struct BT { Elem data; struct BT *left, *right; } BT;

/* Q06 顺序表第 i 位插入 */
bool insert(SqList *L, int i, Elem x) {
    if (!L || L->length >= CAP || i < 1 || i > L->length + 1)
        return false;
    for (int j = L->length; j >= i; --j)
        L->data[j] = L->data[j-1];
    L->data[i-1] = x;
    ++L->length;
    return true;
}

/* AUX 分配失败时返回 NULL。清理函数也释放头结点 */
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

/* Q07A 头插建表 */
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

/* Q07B 尾插建表 */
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

/* Q08 有序单链表合并。A、B 各有头结点，按非降序给出。
   按原题无重复。若两表恰有相同的值，本函数保留这两项。
   新表单独分配，任何原结点的 next 都不改。 */
Node *merge_copy(const Node *A, const Node *B) {
    const Node *p = A->next, *q = B->next;
    Node *C = make(0), *r = C;
    if (!C) return NULL;
    while (p || q) {
        Elem v;
        if (!q || (p && p->data <= q->data)) {
            v = p->data;
            p = p->next;
        } else {
            v = q->data;
            q = q->next;
        }
        Node *s = make(v);
        if (!s) { destroy(C); return NULL; }
        r->next = s;
        r = s;
    }
    return C;
}

/* Q08S 补充。若题目指定为顺序表，输出表 C 与两个输入表独立 */
bool merge_seq(const SqList *A, const SqList *B, SqList *C) {
    if (!A || !B || !C || A == C || B == C ||
        A->length + B->length > CAP) return false;
    int i = 0, j = 0, k = 0;
    while (i < A->length && j < B->length) {
        if (A->data[i] <= B->data[j]) C->data[k++] = A->data[i++];
        else C->data[k++] = B->data[j++];
    }
    while (i < A->length) C->data[k++] = A->data[i++];
    while (j < B->length) C->data[k++] = B->data[j++];
    C->length = k;
    return true;
}

/* Q09 三种遍历。每次访问通过 visit 保存或输出该结点的值 */
typedef void (*Visit)(Elem);
void pre(const BT *t, Visit visit) {
    if (!t) return;
    visit(t->data);
    pre(t->left, visit);
    pre(t->right, visit);
}
void in_order(const BT *t, Visit visit) {
    if (!t) return;
    in_order(t->left, visit);
    visit(t->data);
    in_order(t->right, visit);
}
void post(const BT *t, Visit visit) {
    if (!t) return;
    post(t->left, visit);
    post(t->right, visit);
    visit(t->data);
}

/* Q10 树高按层数计。空树 0，单结点 1 */
int size(const BT *t) {
    if (!t) return 0;
    return 1 + size(t->left) + size(t->right);
}
int height(const BT *t) {
    if (!t) return 0;
    int l = height(t->left), r = height(t->right);
    return 1 + (l > r ? l : r);
}
int count_x(const BT *t, Elem x) {
    if (!t) return 0;
    return (t->data == x) + count_x(t->left,x) + count_x(t->right,x);
}
int leaves(const BT *t) {
    if (!t) return 0;
    if (!t->left && !t->right) return 1;
    return leaves(t->left) + leaves(t->right);
}
const BT *find_x(const BT *t, Elem x) {
    if (!t || t->data == x) return t;
    const BT *p = find_x(t->left, x);
    return p ? p : find_x(t->right, x);
}

/* EXTRA 录音提到的删除、连续子表 */
bool erase_seq(SqList *L, int i, Elem *out) {
    if (!L || i < 1 || i > L->length) return false;
    if (out) *out = L->data[i-1];
    for (int j = i; j < L->length; ++j)
        L->data[j-1] = L->data[j];
    --L->length;
    return true;
}
bool erase_next(Node *p) {
    if (!p || !p->next) return false;
    Node *q = p->next;
    p->next = q->next;
    free(q);
    return true;
}
bool contains_run(const Node *A, const Node *B) {
    if (!B->next) return true;
    for (const Node *s = A->next; s; s = s->next) {
        const Node *p = s, *q = B->next;
        while (p && q && p->data == q->data) {
            p = p->next;
            q = q->next;
        }
        if (!q) return true;
    }
    return false;
}

/* TEST */
#ifndef DS_NO_TEST
static int order[10], pos;
static void save(Elem x) { order[pos++] = x; }
static void check(const Node *L, const Elem a[], int n) {
    assert(L);
    const Node *p = L->next;
    for (int i = 0; i < n; ++i) {
        assert(p && p->data == a[i]); p = p->next;
    }
    assert(!p);
}
int main(void) {
    SqList a = {{1,5},2}, b = {{2,4},2}, c = {{0},0}, full = {{0},CAP};
    int v = 0;
    assert(!insert(&a,0,3) && !insert(&a,4,7) && !insert(&full,2,3));
    assert(insert(&a,2,3) && a.data[1] == 3 && a.data[2] == 5);
    assert(insert(&a,1,0) && insert(&a,5,6));
    assert(erase_seq(&a,5,&v) && v==6 && erase_seq(&a,1,NULL));
    assert(!erase_seq(&a,4,&v) && !erase_seq(&c,1,NULL));
    assert(merge_seq(&a,&b,&c) && c.length==5 && !merge_seq(&a,&b,&a));
    assert(!merge_seq(&full,&b,&c));
    for (int i=0;i<5;++i) assert(c.data[i]==i+1);
    Node *p = build_tail(a.data,3), *q = build_tail(b.data,2);
    Node *h = build_head(a.data,3), *e = build_tail(NULL,0);
    Node *r = merge_copy(p,q), *s = merge_copy(p,e), *t = merge_copy(e,e);
    check(p,a.data,3); check(q,b.data,2); check(r,c.data,5);
    check(h,(int[]){5,3,1},3); check(s,a.data,3); check(t,NULL,0);
    for (Node *u = r; u; u=u->next) {
        for (Node *w=p; w; w=w->next) assert(u!=w);
        for (Node *w=q; w; w=w->next) assert(u!=w);
    }
    Node *sub=build_tail((int[]){2,3},2);
    assert(contains_run(r,sub) && !contains_run(r,q) && contains_run(r,e));
    assert(!erase_next(e) && erase_next(r) && r->next->data==2);
    assert(p->next->data==1 && p->next!=s->next);
    destroy(p);destroy(q);destroy(r);destroy(s);destroy(t);
    destroy(h);destroy(e);destroy(sub);
    BT leaf={3,NULL,NULL},x={2,NULL,&leaf},y={2,NULL,NULL},root={1,&x,&y};
    assert(size(&root)==4 && height(&root)==3 && count_x(&root,2)==2);
    assert(leaves(&root)==2 && leaves(&x)==1 && height(&leaf)==1);
    assert(!size(NULL) && !height(NULL) && !count_x(NULL,2) && !leaves(NULL));
    assert(find_x(&root,2)==&x && !find_x(&root,7) && find_x(&root,3)==&leaf);
    pre(&root,save);
    assert(pos==4 && order[0]==1 && order[1]==2 && order[2]==3 && order[3]==2);
    pos=0; in_order(&root,save);
    assert(pos==4 && order[0]==2 && order[1]==3 && order[2]==1 && order[3]==2);
    pos=0; post(&root,save);
    assert(pos==4 && order[0]==3 && order[1]==2 && order[2]==2 && order[3]==1);
    puts("F08 Q6-Q10 and extra cases: PASS");
    return 0;
}
#endif
