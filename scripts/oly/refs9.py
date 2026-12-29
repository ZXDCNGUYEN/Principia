# Batch 8: Vietnam TST 2025 and 2026, the tasks that work with plain input and output. R = reference solutions, B = brute force.
from refs6 import H
R, B = {}, {}
R['tst25sort'] = H + r'''
int n,q,T=1,L[2200005],Rr[2200005],c[2200005],rt[100005];ll s[2200005];vector<int>v;
int ins(int o,int l,int r,int p){int x=T++;L[x]=L[o];Rr[x]=Rr[o];c[x]=c[o]+1;s[x]=s[o]+v[p];if(l<r){int m=(l+r)/2;if(p<=m)L[x]=ins(L[o],l,m,p);else Rr[x]=ins(Rr[o],m+1,r,p);}return x;}
ll low(int a,int b,int k){int l=0,r=v.size()-1;ll t=0;while(l<r){int d=c[L[b]]-c[L[a]],m=(l+r)/2;if(k<=d)a=L[a],b=L[b],r=m;else k-=d,t+=s[L[b]]-s[L[a]],a=Rr[a],b=Rr[b],l=m+1;}return t+(ll)k*v[l];}
int main(){scanf("%d%d",&n,&q);vector<int>h(n);for(int&x:h)scanf("%d",&x);v=h;sort(v.begin(),v.end());v.erase(unique(v.begin(),v.end()),v.end());for(int i=0;i<n;i++)rt[i+1]=ins(rt[i],0,v.size()-1,lower_bound(v.begin(),v.end(),h[i])-v.begin());
while(q--){int l,r;scanf("%d%d",&l,&r);int a=rt[l-1],b=rt[r],m=r-l+1,k=m/2;ll S=s[b]-s[a],z;auto f=[&](int x){return x?low(a,b,x):0;};if(m==1)z=0;else if(m%2==0){ll lo=f(k);z=2*(S-lo)-2*lo-(f(k+1)-lo)+(lo-f(k-1));}
else{/* k large ones against k+1 small ones, or the other way round */ll p=f(k-1),u=f(k),w=f(k+1),y=f(k+2);z=max(2*(S-w)-2*p-(w-p),2*(S-y)+(y-u)-2*u);}printf("%lld\n",z);}}
'''
B['tst25sort'] = H + r'''
int main(){int n,q;cin>>n>>q;vector<ll>h(n);for(ll&x:h)cin>>x;while(q--){int l,r;cin>>l>>r;vector<ll>a(h.begin()+l-1,h.begin()+r);sort(a.begin(),a.end());ll b=0;do{ll t=0;for(size_t i=1;i<a.size();i++)t+=llabs(a[i]-a[i-1]);b=max(b,t);}while(next_permutation(a.begin(),a.end()));cout<<b<<"\n";}}
'''
R['tst26game'] = H + r'''
/* counts, for every query, the points with a>=A, b<=B, c>=C (offline, divide and conquer on a) */
struct P{int a,b,c,q;};int bit[400010],BN;vector<int>ans;void cdq(vector<P>&v,int l,int r){if(r-l<2)return;int m=(l+r)/2;cdq(v,l,m);cdq(v,m,r);int j=l;for(int i=m;i<r;i++){while(j<m&&v[j].b<=v[i].b){if(v[j].q<0)for(int x=v[j].c+1;x;x&=x-1)bit[x]++;j++;}if(v[i].q>=0)for(int x=v[i].c+1;x<=BN;x+=x&-x)ans[v[i].q]+=bit[x];}
while(j>l){j--;if(v[j].q<0)for(int x=v[j].c+1;x;x&=x-1)bit[x]=0;}inplace_merge(v.begin()+l,v.begin()+m,v.begin()+r,[](const P&x,const P&y){return x.b<y.b;});}
vector<int>cnt(vector<P>v,int q){ans.assign(q,0);sort(v.begin(),v.end(),[](const P&x,const P&y){return x.a!=y.a?x.a>y.a:x.q<y.q;});/* points (q=-1) before queries */cdq(v,0,v.size());return ans;}
int main(){int n,m,q;scanf("%d%d%d",&n,&m,&q);BN=max(n,m)+5;vector<int>h(m),nx(m),lo(n,-1),fi(n,m),d(m+1);vector<vector<int>>at(n);for(int i=0;i<m;i++)scanf("%d",&h[i]),at[h[i]].push_back(i),lo[h[i]]=i,fi[h[i]]=min(fi[h[i]],i);
vector<int>w(n,m);for(int i=m-1;i>=0;i--)nx[i]=w[h[i]],d[i]=d[i+1]+(w[h[i]]==m),w[h[i]]=i;vector<int>big(n+1);for(int v=n-1;v>=0;v--)big[v]=big[v+1]+(lo[v]>=0);
vector<P>x,y,z;for(int i=0;i<m;i++)x.push_back({i,lo[h[i]],nx[i],-1}),z.push_back({i,lo[h[i]],0,-1});for(int v=0;v<n;v++)if(lo[v]>=0)y.push_back({fi[v],lo[v],v,-1});vector<int>r(q),k(q);
for(int i=0;i<q;i++){int l,e,p;scanf("%d%d%d",&l,&e,&p);if(lo[p]>e){r[i]=d[lo[p]+1];continue;}auto it=lower_bound(at[p].begin(),at[p].end(),l);if(it!=at[p].begin()){int t=*prev(it);k[i]=1;r[i]=d[e+1];x.push_back({t+1,e,l,i});z.push_back({l,e,0,i});}else{k[i]=2;r[i]=p+big[p+1];y.push_back({l,e,p+1,i});}}
auto A=cnt(x,q),C=cnt(z,q),D=cnt(y,q);for(int i=0;i<q;i++)printf("%d\n",r[i]+(k[i]==1?A[i]-C[i]:k[i]==2?-D[i]:0));}
'''
B['tst26game'] = H + r'''
int main(){int n,m,q;cin>>n>>m>>q;vector<int>h(m);for(int&x:h)cin>>x;while(q--){int l,r,p;cin>>l>>r>>p;vector<int>a(n);iota(a.begin(),a.end(),0);for(int i=0;i<m;i++)if(i<l||i>r){a.erase(find(a.begin(),a.end(),h[i]));a.insert(a.begin(),h[i]);}cout<<find(a.begin(),a.end(),p)-a.begin()<<"\n";}}
'''
R['tst26station'] = H + r'''
struct N{int l,r,lo,hi;};vector<N>t;const int INF=1e9;
int ins(int o,int l,int r,int p,int v){int x=t.size();t.push_back(t[o]);t[x].lo=min(t[x].lo,v);t[x].hi=max(t[x].hi,v);if(l<r){int m=(l+r)/2;if(p<=m){int y=ins(t[o].l,l,m,p,v);t[x].l=y;}else{int y=ins(t[o].r,m+1,r,p,v);t[x].r=y;}}return x;}
int mg(int a,int b){if(!a||!b)return a+b;int x=t.size();t.push_back({0,0,min(t[a].lo,t[b].lo),max(t[a].hi,t[b].hi)});int l=mg(t[a].l,t[b].l),r=mg(t[a].r,t[b].r);t[x].l=l;t[x].r=r;return x;}
void ask(int o,int l,int r,int a,int b,int&lo,int&hi){if(!o||a>r||b<l)return;if(a<=l&&r<=b){lo=min(lo,t[o].lo);hi=max(hi,t[o].hi);return;}int m=(l+r)/2;ask(t[o].l,l,m,a,b,lo,hi);ask(t[o].r,m+1,r,a,b,lo,hi);}
void run(){int n,K,Q;scanf("%d%d%d",&n,&K,&Q);vector<vector<int>>g(n);for(int i=1,a,b;i<n;i++)scanf("%d%d",&a,&b),g[a].push_back(b),g[b].push_back(a);vector<int>pa(n,-1),de(n),in(n),sz(n,1),o={0},at(n);
{vector<int>s={0};o.clear();while(s.size()){int v=s.back();s.pop_back();in[v]=o.size();o.push_back(v);for(int c:g[v])if(c!=pa[v])pa[c]=v,de[c]=de[v]+1,s.push_back(c);}}for(int i=n-1;i;i--)sz[pa[o[i]]]+=sz[o[i]];
int LG=1;while((1<<LG)<n)LG++;vector<vector<int>>up(LG+1,vector<int>(n));for(int i=0;i<n;i++)up[0][i]=max(0,pa[i]);for(int k=1;k<=LG;k++)for(int i=0;i<n;i++)up[k][i]=up[k-1][up[k-1][i]];
auto lift=[&](int v,int d){for(int k=0;d>0;k++,d/=2)if(d&1)v=up[k][v];return v;};auto lca=[&](int a,int b){if(de[a]<de[b])swap(a,b);a=lift(a,de[a]-de[b]);if(a==b)return a;for(int k=LG;k>=0;k--)if(up[k][a]!=up[k][b])a=up[k][a],b=up[k][b];return pa[a];};auto below=[&](int a,int p){return a==p?-1:lift(a,de[a]-de[p]-1);};
vector<int>U(K),V(K),W(K);vector<vector<int>>by(n);for(int i=0;i<K;i++)scanf("%d%d",&U[i],&V[i]),W[i]=lca(U[i],V[i]),by[W[i]].push_back(i);
/* down: most disjoint paths inside a subtree; e[v]=1 if a path with top v can be added to the best packings of the children */
vector<int>down(n),sc(n),e(n),f(n);iota(f.begin(),f.end(),0);auto fd=[&](int x){while(f[x]!=x)x=f[x]=f[f[x]];return x;};vector<char>cu(K),cv(K);
struct S{bool any=0;int a=-1,b=-1;void add(int x,int y){if(!any){any=1;a=x;b=y;return;}if(a!=x&&a!=y)a=-1;if(b!=x&&b!=y)b=-1;}};vector<S>fam(n);
for(int i=n-1;i>=0;i--){int v=o[i];for(int k:by[v]){cu[k]=fd(U[k])==v;cv[k]=fd(V[k])==v;if(cu[k]&&cv[k])fam[v].add(below(U[k],v),below(V[k],v));}e[v]=fam[v].any;down[v]=sc[v]+e[v];if(i){sc[pa[v]]+=down[v];if(!e[v])f[v]=pa[v];}}
/* end points a of paths that continue above, stored by the depth of the top; the other side must be clean */
t.assign(1,{0,0,INF,-1});vector<int>rt(n);for(int k=0;k<K;k++){if(cv[k]&&U[k]!=W[k])rt[U[k]]=ins(rt[U[k]],0,n-1,de[W[k]],in[U[k]]);if(cu[k]&&V[k]!=W[k])rt[V[k]]=ins(rt[V[k]],0,n-1,de[W[k]],in[V[k]]);}
for(int i=n-1;i;i--){int v=o[i];if(!e[v])rt[pa[v]]=mg(rt[pa[v]],rt[v]);}
vector<int>out(n),J(n);for(int v:o){if(de[v]>J[v]){int lo=INF,hi=-1;ask(rt[v],0,n-1,J[v],de[v]-1,lo,hi);if(hi>=0){int a=below(o[lo],v),b=below(o[hi],v);if(a==b)fam[v].add(a,-1);else fam[v].add(-1,-1);}}
for(int c:g[v])if(c!=pa[v]){int E=fam[v].any&&fam[v].a!=c&&fam[v].b!=c;out[c]=out[v]+sc[v]-down[c]+E;J[c]=E?de[c]:J[v];}}
int C=down[0];vector<int>gd(n);for(int v:o)gd[v]=(sc[v]+out[v]==C-1)+(v?gd[pa[v]]:0);while(Q--){int x,y;scanf("%d%d",&x,&y);int l=lca(x,y);printf("%d\n",C+(gd[x]+gd[y]-gd[l]-(l?gd[pa[l]]:0)==0));}}
int main(){int T;scanf("%d",&T);while(T--)run();}
'''
B['tst26station'] = H + r'''
int main(){int T;cin>>T;while(T--){int n,k,q;cin>>n>>k>>q;vector<vector<int>>g(n);for(int i=1,a,b;i<n;i++)cin>>a>>b,g[a].push_back(b),g[b].push_back(a);auto path=[&](int a,int b){int r=0;function<bool(int,int)>d=[&](int v,int p){bool z=v==b;for(int c:g[v])if(c!=p)z|=d(c,v);if(z)r|=1<<v;return z;};d(a,-1);return r;};vector<int>m(k);for(int&x:m){int a,b;cin>>a>>b;x=path(a,b);}
vector<int>ok;for(int s=0;s<1<<n;s++){bool z=1;for(int x:m)z&=(x&s)!=0;if(z)ok.push_back(s);}while(q--){int a,b;cin>>a>>b;int p=path(a,b),r=99;for(int s:ok)if(s&p)r=min(r,__builtin_popcount(s));cout<<r<<"\n";}}}
'''
# ---- tasks graded by calling functions (server/graders/*.h) ----
GRADER = {'tst26color': 'colorfullib.h', 'tst26magic': 'magicianlib.h', 'tst26vm': 'vmachinelib.h', 'tst26fest': 'festivallib.h'}
R['tst26color'] = r'''#include "colorfullib.h"
static mt19937 rng(7);
struct C{int ball,cnt,id;};
vector<int> solve(int N){vector<int>p(N),B(N,-1);iota(p.begin(),p.end(),0);shuffle(p.begin(),p.end(),rng);
int lo=1,hi=N;while(lo<hi){int m=(lo+hi)/2;if(ask(vector<int>(p.begin(),p.begin()+m)))hi=m;else lo=m+1;}
int e=p[lo-1];vector<int>s(p.begin(),p.begin()+lo-1),in;/* s has one colour less than the threshold; e brings a new one */
for(size_t i=0;i<s.size();){vector<int>q=s;q[i]=e;if(ask(q)){in.push_back(s[i]);s.erase(s.begin()+i);}else i++;}
int h=s.size(),ids=0;vector<C>I,O;for(int x:s)I.push_back({x,1,ids++}),B[x]=ids-1;O.push_back({e,1,ids++});B[e]=ids-1;
/* which candidate has the colour of x? questions always use exactly h known colours */
auto find=[&](int x,vector<C>&L,vector<C>&F,bool fresh){vector<int>c(L.size());iota(c.begin(),c.end(),0);sort(c.begin(),c.end(),[&](int a,int b){return L[a].cnt>L[b].cnt;});if(fresh)c.push_back(-1);
while(c.size()>1){double w=0,z=0;auto W=[&](int i){return i<0?1.0:L[i].cnt+1.0;};for(int i:c)w+=W(i);vector<int>t,r;for(int i:c){bool can=i>=0&&(int)t.size()<h;if(can&&(z+W(i)<=w/2+1e-9||t.empty()))t.push_back(i),z+=W(i);else r.push_back(i);}
if(r.empty())r.push_back(t.back()),t.pop_back();vector<int>q={x};for(int i:t)q.push_back(L[i].ball);for(int i=0;(int)q.size()<h+1;i++)q.push_back(F[i].ball);c=ask(q)?r:t;}return c[0];};
for(int i=lo;i<N;i++){int x=p[i];vector<int>q=s;q.push_back(x);if(!ask(q)){in.push_back(x);continue;}int c=find(x,O,I,(int)O.size()<h+2);if(c<0)O.push_back({x,1,ids}),B[x]=ids++;else O[c].cnt++,B[x]=O[c].id;}
for(int x:in){int c=find(x,I,O,false);I[c].cnt++;B[x]=I[c].id;}return B;}
'''
R['tst26magic'] = r'''#include "magicianlib.h"
typedef unsigned long long ull;typedef __int128 L;static ull t[33],f[33][33];static bool ok;
/* C(a,b), stops growing at 2^62 */
static ull C(ull a,int b){if(b<0||a<(ull)b)return 0;L r=1;for(int i=1;i<=b;i++){r=r*(a-b+i)/i;if(r>((L)1<<62))return 1ull<<62;}return r;}
/* t[n]: rooted trees with n vertices, f[n][s]: forests with n vertices whose trees have at most s */
static void init(){if(ok)return;ok=1;for(int s=0;s<33;s++)f[0][s]=1;for(int n=1;n<33;n++){f[n][0]=0;t[n]=f[n-1][n-1];for(int s=1;s<33;s++){f[n][s]=0;for(int m=0;m*s<=n;m++)f[n][s]+=(m?C(t[s]+m-1,m):1)*f[n-m*s][s-1];}}}
struct T{int n;ull r;vector<int>pre;};
static T rk(const vector<vector<int>>&g,int v){vector<T>c;for(int x:g[v])c.push_back(rk(g,x));sort(c.begin(),c.end(),[](const T&a,const T&b){return a.n!=b.n?a.n>b.n:a.r>b.r;});T o{1,0,{v}};int n=0;for(auto&x:c)n+=x.n,o.pre.insert(o.pre.end(),x.pre.begin(),x.pre.end());o.n=n+1;
size_t i=0;for(int s=n;s;s--){size_t j=i;while(j<c.size()&&c[j].n==s)j++;int m=j-i;for(int k=0;k<m;k++)o.r+=(k?C(t[s]+k-1,k):1)*f[n-k*s][s-1];ull z=0;for(int k=0;k<m;k++)z+=C(c[i+k].r+m-1-k,m-k);o.r+=z*f[n-m*s][s-1];n-=m*s;i=j;}return o;}
static int un(int n,ull r,vector<vector<int>>&g){int v=g.size();g.push_back({});n--;for(int s=n;s&&n;s--){if(s>n)s=n;int m=0;for(;;m++){ull w=(m?C(t[s]+m-1,m):1)*f[n-m*s][s-1];if(r<w)break;r-=w;}ull b=f[n-m*s][s-1],z=b?r/b:0;r=b?r%b:0;n-=m*s;
for(int k=m;k;k--){ull lo=0,hi=t[s]-1;while(lo<hi){ull x=lo+(hi-lo+1)/2;if(C(x+k-1,k)<=z)lo=x;else hi=x-1;}z-=C(lo+k-1,k);int c=un(s,lo,g);g[v].push_back(c);}}return v;}
vector<int> solveAlice(vector<vector<int>> adj){init();int n=adj.size();vector<char>c(n);for(auto&v:adj)for(int x:v)c[x]=1;int r=0;while(c[r])r++;T o=rk(adj,r);vector<int>S(n);ull z=o.r;for(int k=n;k;k--){int x=k-1;while(C(x+1,k)<=z)x++;z-=C(x,k);S[o.pre[k-1]]=x+1;}return S;}
vector<vector<int>> solveBob(vector<int> S){init();int n=S.size();vector<int>o(n);iota(o.begin(),o.end(),0);sort(o.begin(),o.end(),[&](int a,int b){return S[a]<S[b];});ull z=0;for(int k=1;k<=n;k++)z+=C(S[o[k-1]]-1,k);vector<vector<int>>g,r(n);un(n,z,g);for(int i=0;i<n;i++)for(int c:g[i])r[o[i]].push_back(o[c]);return r;}
'''
R['tst26vm'] = r'''#include "vmachinelib.h"
void solve(int n){int z=1999,one=1998,e=1997,x=1996,a=1995,b=1994,neg=1993,K=400,P=K+n+1,D=P+n+1,Q=D+n+1;/* K[v]=v, P[v]: jump pointer, D[v]: its length, Q[v]: place in the output */
cmp(z,z,one);sub(z,one,neg);for(int v=1;v<=n;v++)sub(K+v-1,neg,K+v);
for(int v=1;v<=n;v++){sub(z,z,a);for(int i=0;i<n-1;i++)cmp(2*i+1,K+v,e),mul(e,2*i,x),sub(a,x,a);sub(z,a,P+v);sub(one,z,D+v);}
for(int s=1;s<n;s*=2)for(int v=1;v<=n;v++){sub(z,z,a);sub(z,z,b);for(int w=1;w<=n;w++)cmp(P+v,K+w,e),mul(e,D+w,x),sub(a,x,a),mul(e,P+w,x),sub(b,x,b);sub(D+v,a,D+v);sub(z,b,P+v);}
sub(z,z,b);/* minus the number of vertices placed so far */for(int d=1;d<=n;d++)for(int v=1;v<=n;v++)cmp(D+v,K+d,e),mul(e,b,x),sub(Q+v,x,Q+v),sub(b,e,b);
for(int p=0;p<n;p++){sub(z,z,a);for(int v=1;v<=n;v++)cmp(Q+v,K+p,e),mul(e,K+v,x),sub(a,x,a);sub(z,a,a);print(a);}}
'''
R['tst26fest'] = r'''#include "festivallib.h"
typedef bitset<200> Z;static int n,S;
/* list scheduling: every turn takes the S free vertices with the largest priority */
static vector<int> go(const vector<vector<int>>&g,const vector<vector<int>>&pr){vector<int>d(n),t(n),f;for(auto&v:g)for(int x:v)d[x]++;for(int i=0;i<n;i++)if(!d[i])f.push_back(i);int k=0;while(f.size()){k++;sort(f.begin(),f.end(),[&](int a,int b){return pr[a]>pr[b];});vector<int>r;if((int)f.size()>S)r.assign(f.begin()+S,f.end()),f.resize(S);for(int v:f){t[v]=k;for(int x:g[v])if(!--d[x])r.push_back(x);}f=r;}return t;}
vector<int> solveGenius(int N,int S_,const vector<int>&U,const vector<int>&V){n=N;S=S_;vector<int>best;int bl=1e9;mt19937 rng(5);
vector<vector<int>>g[2];for(auto&q:g)q.resize(n);{vector<vector<int>>a(n);vector<int>d(n),o;for(size_t i=0;i<U.size();i++)a[U[i]].push_back(V[i]),d[V[i]]++;for(int i=0;i<n;i++)if(!d[i])o.push_back(i);for(size_t h=0;h<o.size();h++)for(int x:a[o[h]])if(!--d[x])o.push_back(x);
vector<int>at(n);for(int i=0;i<n;i++)at[o[i]]=i;vector<Z>r(n);for(int h=n-1;h>=0;h--){int v=o[h];sort(a[v].begin(),a[v].end(),[&](int x,int y){return at[x]<at[y];});for(int x:a[v])if(!r[v][x])g[0][v].push_back(x),g[1][x].push_back(v),r[v]|=r[x],r[v][x]=1;}}/* transitive reduction */
auto start=chrono::steady_clock::now();int lb=(n+S-1)/S;
for(int it=0;;it++){for(int dir=0;dir<2;dir++){auto&a=g[dir];auto&b=g[!dir];vector<int>d(n),o,lv(n,1);for(int i=0;i<n;i++)d[i]=a[i].size();
/* Coffman-Graham labels: smallest list of successor labels first */vector<vector<int>>pr(n);vector<int>lab(n),rnd(n);for(int&x:rnd)x=it?rng()%1000:0;vector<char>done(n);for(int L=1;L<=n;L++){int c=-1;vector<int>cl;for(int v=0;v<n;v++)if(!done[v]&&!d[v]){vector<int>l;for(int x:a[v])l.push_back(lab[x]);sort(l.rbegin(),l.rend());if(c<0||l<cl||(l==cl&&rnd[v]<rnd[c]))c=v,cl=l;}done[c]=1;lab[c]=L;for(int x:a[c])lv[c]=max(lv[c],lv[x]+1);for(int x:b[c])d[x]--;}
lb=max(lb,*max_element(lv.begin(),lv.end()));for(int m=0;m<3;m++){for(int v=0;v<n;v++)pr[v]=m==0?vector<int>{lab[v]}:m==1?vector<int>{lv[v],(int)a[v].size(),lab[v]}:vector<int>{lv[v]*100+rnd[v]/8,lab[v]};auto t=go(a,pr);int k=*max_element(t.begin(),t.end());if(k<bl){bl=k;best=t;if(dir)for(int&x:best)x=k+1-x;}}}
if(bl==lb||chrono::duration<double>(chrono::steady_clock::now()-start).count()>.35)break;}return best;}
bool solveCitizen(const vector<int>&A,const vector<vector<int>>&h){int j=1,idle=0;for(auto&x:h)if(x.empty())idle++;else j++,idle=0;return count(A.begin(),A.end(),j)==idle;}
'''
