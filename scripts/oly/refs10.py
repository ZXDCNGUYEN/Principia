# Batch 9: the rest of Vietnam TST 2025. R = reference solutions, B = brute force; GRADER: tasks graded by calling functions (server/graders).
R, B = {}, {}
GRADER = {'tst25maze': 'treasurelib.h', 'tst25point': 'cpointlib.h', 'tst25match': 'smatchlib.h'}
R['tst25pow'] = r'''#include <bits/stdc++.h>
using namespace std;
int N,W;struct O{char c;int a,b,f;};/* value ids; f: final cell or 0 */
vector<O>v;/* v[0] = the constant 1 kept in cell 1 */
int op(char c,int a,int b,int f=0){v.push_back({c,a,b,f});return v.size()-1;}
/* x^p by the sliding window method ('*'), or p*x by doubling ('+') */
int power(int x,int p,int f=0,char c='*',int mw=4){string b;for(int q=p;q;q/=2)b+=char('0'+q%2);reverse(b.begin(),b.end());int n=b.size(),bw=1,bc=99;
 auto go=[&](int w,bool real){int cost=0,acc=-1,mx=1;vector<array<int,2>>st;/* {squares, odd power} */for(int i=0;i<n;){int j,z=0;if(b[i]=='0'){z=1;j=i+1;while(j<n&&b[j]=='0')j++;st.push_back({j-i,0});i=j;continue;}j=min(n,i+w);while(b[j-1]=='0')j--;for(int k=i;k<j;k++)z=2*z+b[k]-'0';mx=max(mx,z);st.push_back({i?j-i:0,z});i=j;}
  cost=mx>1?1+(mx-1)/2:0;for(size_t k=0;k<st.size();k++){cost+=st[k][0];if(k&&st[k][1])cost++;}if(!real)return cost;
  vector<int>od(mx/2+1);od[0]=x;int left_ops=cost;auto mk=[&](int a,int d){left_ops--;return op(c,a,d,left_ops?0:f);};if(mx>1){int s=mk(x,x);for(int k=1;k<=mx/2;k++)od[k]=mk(od[k-1],s);}
  for(size_t k=0;k<st.size();k++){for(int q=0;q<st[k][0];q++)acc=mk(acc,acc);if(st[k][1])acc=k?mk(acc,od[st[k][1]/2]):od[st[k][1]/2];}return acc;};
 for(int w=1;w<=min(W,mw);w++){int k=go(w,0);if(k<bc)bc=k,bw=w;}return go(bw,1);}
bool plan(int m,vector<array<int,4>>&out){v.assign(1,{'1',0,0,1});vector<int>spf(N+2),pr;for(int i=2;i<=N;i++)if(!spf[i]){pr.push_back(i);for(int j=i;j<=N;j+=i)if(!spf[j])spf[j]=i;}
 vector<int>B(N+1),R(N+1),lastb(N+1);B[1]=0;map<int,int>num;num[1]=0;function<int(int)>small=[&](int k){if(num.count(k))return num[k];int r=k==2?op('+',0,0):op('+',small(k-2),small(k%2?1:2));return num[k]=r;};
 map<pair<int,int>,int>st;function<int(int,int)>step=[&](int a,int g)->int{if(g==1)return B[a];auto k=make_pair(a,g);if(st.count(k))return st[k];int r;if(g==2)r=op('*',B[a],B[a]);else r=op('*',step(a,g-2),step(a,2));return st[k]=r;};
 int cnt=0,cur=1;auto prime=[&](int p){int g=p-cur;int x=p==2?small(2):op('+',cnt,small(g));cnt=x;cur=p;return x;};
 if(m<0)for(int i=N;i>1;i--){int x=power(0,i,0,'+',1);power(x,i,i,'*',1);}/* small N: every number on its own */
 else for(int b=2;b<=N;b++){if(spf[b]==b){int x=prime(b);if(b>m||2*b<=N)B[b]=power(x,b,b>m?b:0);}
  if(2*b>N)continue;map<int,int>gp;int P=B[b],e=1;for(int a:pr){if(a>spf[b]||a*b>N)break;
   if(a==2)P=op('*',P,P),gp[2]=P;else{int g=a-e;if(a==3)P=op('*',P,B[b]);else{while(!gp.count(g)){int h=gp.rbegin()->first;gp[h+2]=op('*',gp[h],gp[2]);}P=op('*',P,gp[g]);}}e=a;
   if(b==a)R[a]=power(B[a],a);else R[a]=op('*',R[a],step(a,b-lastb[a]));lastb[a]=b;B[a*b]=op('*',P,R[a],a*b);}}
 for(int i=(int)pr.size()-1;i>=0;i--)if(pr[i]<=m){int p=pr[i];int x=power(0,p,0,'+',1);power(x,p,p,'*',1);}
 int T=v.size();vector<int>last(T),ft(N+1,-1),cell(T);for(int i=1;i<T;i++){last[v[i].a]=i;last[v[i].b]=i;if(v[i].f)ft[v[i].f]=i;}for(int i=2;i<=N;i++)if(ft[i]<0)return 0;
 /* drop unused values is not needed: every value is used */
 set<pair<int,int>>fr;for(int i=2;i<=N;i++)fr.insert({ft[i],i});cell[0]=1;out.clear();
 for(int i=1;i<T;i++){int a=v[i].a,b=v[i].b,ca=cell[a],cb=cell[b];if(last[i]==0&&!v[i].f)continue;for(int z:{a,b})if(z&&!v[z].f&&last[z]==i)fr.insert({ft[cell[z]],cell[z]});
  if(v[i].f){auto it=fr.find({i,v[i].f});if(it==fr.end())return 0;fr.erase(it);cell[i]=v[i].f;}
  else{auto it=fr.lower_bound({last[i],0});if(it==fr.end())return 0;cell[i]=it->second;fr.erase(it);}
  out.push_back({v[i].c,ca,cb,cell[i]});}
 return 1;}
int main(){scanf("%d",&N);if(N<2){puts("0");return 0;}vector<array<int,4>>best,o;int c=1e9;for(W=1;W<5;W++)for(int m:{-1,0,2,3,5,7,11})if(m<=N&&(m>=0||N<20)&&plan(m,o)&&(int)o.size()<c)best=o,c=o.size();
 if(c==1000000000){puts("-1");return 0;}string s=to_string(c)+"\n";for(auto&x:best){s+=char(x[0]);for(int k=1;k<4;k++)s+=' ',s+=to_string(x[k]);s+='\n';}fputs(s.c_str(),stdout);}
'''
R['tst25maze'] = r'''#include "treasurelib.h"
typedef unsigned long long ull;
static ull mx(ull a,ull b){a^=b*0x9E3779B97F4A7C15ull+0x7F4A7C15ull+(a<<6)+(a>>2);a^=a>>32;a*=0xD6E8FEB86659FD93ull;a^=a>>32;a*=0xD6E8FEB86659FD93ull;return a^(a>>32);}
struct Tree{
 int n=0;vector<vector<int>>ch,g;vector<int>pa,lamp;/* as walked; room 0 is the start */
 int cur=0;vector<int>S;
 int dir(int mark){for(int i=1;i<4;i++)if(S[i]==mark)return i;return 0;}
 void go(int v){S=move(dir(v+1));cur=v;}
 void walk(vector<int>s){S=s;pa={-1};ch.resize(1);lamp={s[0]};while(1){int i=dir(0);if(i){S=move(i);int v=pa.size();pa.push_back(cur);ch.push_back({});ch[cur].push_back(v);lamp.push_back(S[0]);cur=v;}else if(pa[cur]<0)break;else go(pa[cur]);}
  n=pa.size();g=ch;for(int v=1;v<n;v++)g[v].push_back(pa[v]);}
 /* rooted at the centre */
 int r1,r2=-1;vector<int>up,ord,id,oup;vector<ull>H,K;int m=0;
 void root(int r,int block){up[r]=block;ord.push_back(r);for(size_t h=ord.size()-1;h<ord.size();h++){int v=ord[h];for(int x:g[v])if(x!=up[v])up[x]=v,ord.push_back(x);}}
 void shapes(bool lit){for(int h=n-1;h>=0;h--){int v=ord[h];ull a[3];int c=0;for(int x:g[v])if(x!=up[v])a[c++]=H[x];sort(a,a+c);ull z=lit&&lamp[v]?77:5;for(int i=0;i<c;i++)z=mx(z,a[i]);H[v]=z;}for(int v:ord)K[v]=up[v]<0||v==r1||v==r2?mx(1,H[v]):mx(K[up[v]],H[v]);}
 void centre(){up.assign(n,-1);H.assign(n,0);K=H;ord.clear();root(0,-1);vector<int>sz(n,1);for(int h=n-1;h;h--)sz[up[ord[h]]]+=sz[ord[h]];vector<int>c;for(int v=0;v<n;v++){int b=n-sz[v];for(int x:g[v])if(x!=up[v])b=max(b,sz[x]);if(2*b<=n)c.push_back(v);}
  r1=c[0];if(c.size()==2){r2=c[1];ord.clear();root(r1,r2);root(r2,r1);vector<int>o;/* parents first */vector<ull>k;shapes2();if(H[r1]!=H[r2]){if(H[r1]<H[r2])swap(r1,r2);r2=-1;}}
  ord.clear();if(r2<0)root(r1,-1);else root(r1,r2),root(r2,r1);}
 void shapes2(){shapes(false);}
 void orbits(){shapes(false);vector<ull>k=K;sort(k.begin(),k.end());k.erase(unique(k.begin(),k.end()),k.end());m=k.size();id.resize(n);oup.assign(m,-1);for(int v=0;v<n;v++)id[v]=lower_bound(k.begin(),k.end(),K[v])-k.begin();for(int v:ord)if(v!=r1&&v!=r2)oup[id[v]]=id[up[v]];}
 vector<int>kids(int v){vector<int>r;for(int x:g[v])if(x!=up[v])r.push_back(x);return r;}
 /* small mazes: a room picked by a hash of the whole picture among the rooms that can be told apart */
 int pick(){shapes(true);vector<ull>k=K;ull all=0;for(ull x:K)all+=mx(x,3);sort(k.begin(),k.end());int b=-1;ull bh=~0ull;for(int v=0;v<n;v++){auto p=equal_range(k.begin(),k.end(),K[v]);if(p.second-p.first==1){ull h=mx(all,K[v]);if(h<bh)bh=h,b=v;}}return b;}
};
static const int SMALL=100;
static vector<int> par(Tree&t){vector<int>p=t.lamp;for(int h=t.n-1;h>=0;h--){int v=t.ord[h];if(v!=t.r1&&v!=t.r2)p[t.up[v]]^=p[v];}return p;}
void solveBob(vector<int> S){Tree t;t.walk(S);t.centre();int v;if(t.n<=SMALL)v=max(0,t.pick());else{t.orbits();int s=0;for(int i=0;i<t.n;i++)if(t.lamp[i])s^=t.id[i];vector<int>p=par(t),path;for(int o=s;o>=0;o=t.oup[o])path.push_back(o);reverse(path.begin(),path.end());
  if(t.r2>=0)v=p[t.r1]?t.r1:t.r2;else v=t.r1;for(size_t i=1;i<path.size();i++){vector<int>c;for(int x:t.kids(v))if(t.id[x]==path[i])c.push_back(x);if(c.size()==1)v=c[0];else if(c.size()==2)v=p[c[0]]==t.lamp[v]?c[0]:c[1];else v=p[c[0]]?c[0]:p[c[1]]?c[1]:c[2];}}
 vector<int>a;for(int x=v;x>0;x=t.pa[x])a.push_back(x);while(a.size())t.go(a.back()),a.pop_back();}
static vector<int> choose_(Tree&t,mt19937&rng){int n=t.n;
 if(n<=SMALL){vector<int>f;if(t.pick()==0)return f;for(int a=0;a<n;a++){t.lamp[a]^=1;bool ok=t.pick()==0;t.lamp[a]^=1;if(ok)return{a};}
  for(int a=0;a<n;a++)for(int b=0;b<a;b++){t.lamp[a]^=1;t.lamp[b]^=1;bool ok=t.pick()==0;t.lamp[a]^=1;t.lamp[b]^=1;if(ok)return{a,b};}
  for(int it=0;;it++){int k=min(n,3+it/3000);set<int>s;while((int)s.size()<k)s.insert(rng()%n);for(int x:s)t.lamp[x]^=1;bool ok=t.pick()==0;for(int x:s)t.lamp[x]^=1;if(ok)return vector<int>(s.begin(),s.end());}}
 t.orbits();vector<int>p=par(t);struct B{int u,c1,E;vector<int>off;bool top;};vector<B>b;/* branchings from the treasure upwards */
 for(int v=0;;v=t.up[v]){bool top=v==t.r1||v==t.r2;if(top&&t.r2<0)break;int u=top?-1:t.up[v];B z{u,v,0,{},top};if(top)z.off={v==t.r1?t.r2:t.r1};else{for(int x:t.kids(u))if(x!=v&&t.id[x]==t.id[v])z.off.push_back(x);if(z.off.size()==2)z.top=1;}if(z.off.size())b.push_back(z);if(top)break;}
 int k=b.size();/* regions: 0..k free ones, k+1+j.. the twins */vector<vector<int>>reg(k+1);vector<int>col(n,k);auto paint=[&](int r,int c){vector<int>q={r};for(size_t h=0;h<q.size();h++){int v=q[h];col[v]=c;for(int x:t.kids(v))q.push_back(x);}};
 vector<vector<int>>twin(k);for(int j=k-1;j>=0;j--){for(int x:b[j].off)twin[j].push_back(reg.size()),reg.push_back({}),paint(x,reg.size()-1);paint(b[j].c1,j);if(!b[j].top)col[b[j].u]=-1;}
 for(int v=0;v<n;v++)if(col[v]>=0)reg[col[v]].push_back(v);int R=reg.size();vector<vector<pair<int,int>>>by(R);for(int i=0;i<R;i++){shuffle(reg[i].begin(),reg[i].end(),rng);for(int v:reg[i])by[i].push_back({t.id[v],v});sort(by[i].begin(),by[i].end(),[](auto&x,auto&y){return x.first<y.first;});}
 auto find=[&](int r,int w){auto it=lower_bound(by[r].begin(),by[r].end(),make_pair(w,-1));return it!=by[r].end()&&it->first==w?it->second:-1;};
 int s0=t.id[0];for(int v=0;v<n;v++)if(t.lamp[v])s0^=t.id[v];
 /* cheapest toggles: f[j][x] with x = change of the parity inside c1_j */
 vector<array<int,2>>f(k+1,{99,99});vector<array<int,2>>fr(k+1);f[0]={0,1};auto stepc=[&](int j,int x){int q=p[b[j].c1]^x,c=0;if(b[j].top){if(!q)return 99;for(int o:b[j].off)c+=p[o];return c;}c=(p[b[j].off[0]]==q)+(t.lamp[b[j].u]!=q);return c;};
 for(int j=0;j<k;j++)for(int x=0;x<2;x++){int c=stepc(j,x);if(c>=99)continue;for(int y=0;y<2;y++){if(y&&reg[j+1].empty())continue;int z=(x+c+y)&1;if(f[j][x]+c+y<f[j+1][z])f[j+1][z]=f[j][x]+c+y,fr[j+1][z]=2*x+y;}}
 vector<int>best;for(int extra=0;extra<8;extra++)for(int zz=0;zz<2;zz++)for(int it=0;it<400;it++){int z=f[k][0]<=f[k][1]?zz:1-zz;if(f[k][z]>50)continue;vector<int>rs,fix;int x=z;for(int j=k;j;j--){int c=fr[j][x];if(c&1)rs.push_back(j);x=c>>1;int q=p[b[j-1].c1]^x;if(b[j-1].top){for(size_t i=0;i<b[j-1].off.size();i++)if(p[b[j-1].off[i]])rs.push_back(twin[j-1][i]);}else{if(p[b[j-1].off[0]]==q)rs.push_back(twin[j-1][0]);if(t.lamp[b[j-1].u]!=q)fix.push_back(b[j-1].u);}}if(x)rs.push_back(0);
   int e=extra;while(e){int r=rng()%R;if(rng()%2||e==1)r=k;if(reg[r].empty()){if(e==1)break;continue;}if(r==k)rs.push_back(r),e--;else if(e>1)rs.push_back(r),rs.push_back(r),e-=2;}if(e)continue;
   shuffle(rs.begin(),rs.end(),rng);int w=s0;for(int v:fix)w^=t.id[v];if(rs.empty()){if(!w)return fix;continue;}vector<int>a=fix;while(rs.size()>2){int r=rs.back();rs.pop_back();int v=reg[r][rng()%reg[r].size()];a.push_back(v);w^=t.id[v];}
   auto fin=[&](){set<int>q(a.begin(),a.end());return q.size()==a.size();};
   if(rs.size()==1){int v=find(rs[0],w);if(v<0)continue;a.push_back(v);if(fin())return a;continue;}
   int c=0;for(int v:reg[rs[0]]){int y=find(rs[1],w^t.id[v]);if(y>=0){a.push_back(v);a.push_back(y);if(fin())return a;a.pop_back();a.pop_back();if(++c>20)break;}}}
 return best;}
void solveAlice(vector<int> S){Tree t;t.walk(S);t.centre();mt19937 rng(1);auto f=choose_(t,rng);vector<char>q(t.n);for(int x:f)q[x]=1;if(f.empty())return;vector<size_t>at(t.n);if(q[0])flip();while(1){int v=t.cur;if(at[v]<t.ch[v].size()){int c=t.ch[v][at[v]++];t.go(c);if(q[c])flip();}else if(!v)break;else t.go(t.pa[v]);}}
'''
R['tst25perm'] = r'''#include <bits/stdc++.h>
using namespace std;typedef long long ll;
int n,Q;vector<int>U,A,B;vector<ll>ans;
/* offline counting: points (q,tq,tp), queries q<=x, tq<=y, tp<=z with weight w for answer id */
struct E{int x,y,z,id;ll w;};
static void cdq(vector<E>&v,int l,int r,vector<int>&bit,vector<E>&tmp){if(r-l<2)return;int m=(l+r)/2,Z=bit.size();cdq(v,l,m,bit,tmp);cdq(v,m,r,bit,tmp);
 int i=l,j=m,k=l,c=0;while(i<m||j<r){if(i<m&&(j>=r||v[i].y<=v[j].y)){if(v[i].id<0){for(int p=v[i].z;p<Z;p+=p&-p)bit[p]++;c++;}tmp[k++]=v[i++];}else{if(v[j].id>=0&&c){ll s=0;for(int p=v[j].z;p;p&=p-1)s+=bit[p];ans[v[j].id]+=s*v[j].w;}tmp[k++]=v[j++];}}
 for(i=l;i<m;i++)if(v[i].id<0)for(int p=v[i].z;p<Z;p+=p&-p)bit[p]--;copy(tmp.begin()+l,tmp.begin()+r,v.begin()+l);}
/* vertices to the right of u with a larger value */
void half(const vector<int>&P,const vector<int>&S){vector<int>M(n+1),rr(n+1),g(n+1),at(n+1),dep(n+2),tin(n+2),q(n+1),low(n+1);for(int i=1;i<=n;i++)M[i]=max(M[i-1],P[i]),at[P[i]]=i;for(int y=1;y<=n;y++)rr[y]=max(rr[y-1],at[y]);
 for(int i=1;i<=n;i++)g[i]=rr[M[i]],q[i]=lower_bound(M.begin()+1,M.end(),P[i])-M.begin();vector<int>bit(n+2);for(int i=n;i;i--){for(int p=P[i];p;p&=p-1)low[i]+=bit[p];for(int p=P[i];p<=n;p+=p&-p)bit[p]++;}
 /* forest of jumps g, children in increasing order */vector<vector<int>>ch(n+1);vector<int>st;for(int i=n;i;i--){if(g[i]==i)st.push_back(i);else ch[g[i]].push_back(i);}vector<ll>ps(n+1);int T=0;vector<vector<int>>up(17,vector<int>(n+1));
 while(st.size()){int v=st.back();st.pop_back();tin[v]=++T;if(g[v]!=v)dep[v]=dep[g[v]]+1;ps[v]=v+(g[v]!=v?ps[g[v]]:0);for(int c:ch[v])st.push_back(c);}
 up[0]=g;up[0][0]=0;for(int k=1;k<17;k++)for(int i=1;i<=n;i++)up[k][i]=up[k-1][up[k-1][i]];auto anc=[&](int v,int d){d=min(d,dep[v]);for(int k=0;d;k++,d/=2)if(d&1)v=up[k][v];return v;};
 vector<E>two;vector<E>c0,c1;/* c0: q and pos on the same level, c1: one level apart */vector<vector<array<ll,3>>>W(n+1);
 for(int i=1;i<=n;i++)(dep[q[i]]==dep[i]?c0:c1).push_back({q[i],tin[q[i]],tin[i],-1,0});
 auto wq=[&](int x,int y,int id,ll w){W[x].push_back({y,id,w});};int INF=n+1;
 for(int i=0;i<Q;i++){int u=S[i],r1=max(u,rr[P[u]]),tm=2*dep[u]+4,b=min(B[i],tm),a=min(A[i]-1,tm);int st0[2]={u,r1},c=u+low[u];auto R=[&](int s){return anc(st0[s&1],s/2);};
  auto N=[&](int t,ll w){if(t<2)return;ans[i]+=w*(R(t-1)-c);wq(R(t-2),R(t-1),i,w);};N(b,b);N(a,-a);int lo=max(a,2)-2,hi=b-3;if(hi<lo)continue;ans[i]+=(ll)(hi-lo+1)*c;
  /* sum of R_s for s in [lo+1,hi+1] */auto pre=[&](int s,int par){/* sum over s'<=s of that parity */if(s<par)return 0ll;int j=(s-par)/2,v=st0[par],d=min(j,dep[v]),w=anc(v,d);return ps[v]-ps[w]+w+(ll)(j-d)*w;};
  for(int par=0;par<2;par++){ans[i]-=pre(hi+1,par)-pre(lo,par);
   int x=par?r1:u,y=par?g[u]:r1;int j1=max(0,(lo-par+1)/2),j2=hi<par?-1:(hi-par)/2;if(lo<=par)j1=0;if(j2<j1)continue;if(j1==0){wq(x,y,i,-1);j1=1;}if(j2<j1)continue;int qa=anc(x,j1-1),qb=anc(x,j2);if(qa==qb)continue;int de=dep[x]-dep[y],tu=tin[x],tr=tin[y];
   for(int e=0;e<2;e++){int z=e?qb:qa;ll w=e?-1:1;/* count of tp>tr is all minus tp<=tr */
    if(!de){c1.push_back({z,tu,INF,i,w});c0.push_back({z,tu,INF,i,w});c0.push_back({z,tu,tr,i,-w});c1.push_back({z,INF,INF,i,w});c1.push_back({z,INF,tr,i,-w});c1.push_back({z,tu,INF,i,-w});c1.push_back({z,tu,tr,i,w});}
    else{c1.push_back({z,tu,INF,i,w});c1.push_back({z,tu,tr,i,-w});}}}}
 fill(bit.begin(),bit.end(),0);vector<vector<int>>by(n+1);for(int i=1;i<=n;i++)by[q[i]].push_back(i);int tot=0;for(int x=1;x<=n;x++){for(int p:by[x]){tot++;for(;p<=n;p+=p&-p)bit[p]++;}for(auto&z:W[x]){ll s=tot;for(int p=z[0];p;p&=p-1)s-=bit[p];ans[z[1]]+=s*z[2];}}
 for(auto*v:{&c0,&c1}){stable_sort(v->begin(),v->end(),[](const E&a,const E&b){return a.x!=b.x?a.x<b.x:(a.id<0)>(b.id<0);});vector<int>bt(n+2);vector<E>tmp(v->size());cdq(*v,0,v->size(),bt,tmp);}}
int main(){scanf("%d%d",&n,&Q);vector<int>P(n+1);for(int i=1;i<=n;i++)scanf("%d",&P[i]);U.resize(Q);A=B=U;ans.assign(Q,0);for(int i=0;i<Q;i++)scanf("%d%d%d",&U[i],&A[i],&B[i]);
 half(P,U);vector<int>P2(n+1),V(Q);for(int i=1;i<=n;i++)P2[n+1-i]=n+1-P[i];for(int i=0;i<Q;i++)V[i]=n+1-U[i];half(P2,V);
 /* distance 1 */vector<int>c(n+1),bit(n+1);for(int i=1;i<=n;i++){int s=0;for(int p=P[i];p;p&=p-1)s+=bit[p];for(int p=P[i];p<=n;p+=p&-p)bit[p]++;c[i]=(i-1-s)+(P[i]-1-s);}
 for(int i=0;i<Q;i++)printf("%lld\n",ans[i]+(A[i]==1?c[U[i]]:0));}
'''
R['tst25point'] = r'''#include "cpointlib.h"
/* Everything is computed blindly with add, sub (which stops at 0, so it can compare) and half; questions are only used to read the 8 answers. */
enum{ONE=40,F,Z,A,B,C,D,E2,X,Y,S,T2};
static void cp(int a,int b){sub(Z,Z,Z);add(a,Z,b);}
static void shl(int a,int k){while(k--)add(a,a,a);}
static void shr(int a,int b,int k){cp(a,b);while(k--)half(b,b);}
static void low(int a,int b,int k){/* b = a mod 2^k, uses S */shr(a,S,k);shl(S,k);sub(a,S,b);}
static void sel(int e,int v,int bits){/* v = e ? v : 0, uses S */sub(ONE,e,S);shl(S,bits);sub(v,S,v);}
static void sortup(int n){/* cells 0..n-1 */for(int i=0;i<n;i++)for(int j=0;j+1<n-i;j++){sub(j,j+1,S);sub(j,S,j);add(j+1,S,j+1);}}
vector<int> solve(){for(int i=0;i<29;i++){/* cell i = 2^5*(16(x mod 8)+(y mod 8)) + i ; cells 58.. are free at first */
  for(int c:{2*i,2*i+1}){sub(63,63,63);add(c,63,62);for(int k=0;k<3;k++)half(62,62);for(int k=0;k<3;k++)add(62,62,62);if(!i&&c==0)add(c,63,58),add(63,63,59);/* 58: largest coordinate so far */sub(c,58,61);add(58,61,58);sub(c,62,c);}
  add(2*i,2*i,61);for(int k=0;k<3;k++)add(61,61,61);add(61,2*i+1,i);}
 sub(63,63,63);add(58,63,ONE);for(int k=0;k<31;k++)half(ONE,S),sub(ONE,S,ONE);/* the constant 1, or 0 if all coordinates are 0 */
 {string s(64,'0');sub(Z,Z,Z);s[ONE]=s[Z]='1';if(ask(s))return{0,1,2,3,4,5,6,7};}
 for(int i=0;i<29;i++){shl(i,5);for(int b=0;b<5;b++)if(i>>b&1){cp(ONE,A);shl(A,b);add(i,A,i);}}
 for(int l=0,n=29,w=5;l<3;l++,w*=2){int top=w+8;
  for(int i=0;i<n;i++){/* put the class 2(x mod 2)+(y mod 2) in front */shr(i,A,w);low(A,B,1);shr(A,A,4);low(A,A,1);add(A,A,A);add(A,B,A);shl(A,top);add(i,A,i);}
  sortup(n);sub(F,F,F);if(l==2)sub(X,X,X),sub(Y,Y,Y),sub(T2,T2,T2);
  for(int i=1;i<n;i++){int h=i-1;if(i==1)cp(ONE,F);/* F: is the previous item unused? E2 = F and same class */
   shr(h,A,top);shr(i,B,top);sub(A,B,C);sub(B,A,D);add(C,D,C);sub(ONE,C,C);add(C,F,E2);sub(E2,ONE,E2);sub(ONE,E2,F);
   low(h,A,w);low(i,B,w);
   if(l==2){/* keep the first success */sub(E2,T2,E2);add(T2,E2,T2);sel(E2,A,w);sel(E2,B,w);add(X,A,X);add(Y,B,Y);continue;}
   shr(h,C,w);low(C,C,8);shr(i,D,w);low(D,D,8);add(C,D,C);half(C,C);shl(C,2*w);shl(A,w);add(A,B,A);add(A,C,A);sel(E2,A,2*w+8);shl(E2,2*w+8);add(A,E2,h);}
  if(l<2){int m=n-1;sortup(m);n=l?5:13;/* the n largest ones are pairs */for(int i=0;i<n;i++){cp(m-n+i,A);cp(ONE,B);shl(B,2*w+8);sub(A,B,i);}}}
 vector<int>r;for(int c:{X,Y})for(int k=0;k<4;k++){int v=0;for(int b=0;b<5;b++){low(c,A,1);half(c,c);string s(64,'0');s[A]=s[ONE]='1';if(ask(s))v|=1<<b;}r.push_back(v);}return r;}
'''
R['tst25match'] = r'''#include "smatchlib.h"
/* two fixed questions tell every (N,L,R) apart; the first one alone is enough for 169 of the 445 triples */
static const string Q1="gfdakfglgfafffilhmaklelkaibmfmibcclkaeddbjfhmijghlhahcfgkmahlgglbdlffdhlailchkbmlecc",Q2="ccjhcgelfdeahlacceedaihbjgjfhdifmjkdelfcfcicdjhblbkmhlbmiflh";
static int A[1<<12][202],Bk[1<<12][202],N,L,R,f[1<<13];static vector<array<int,3>>T;static vector<int>t1,t2;
/* answers for all triples. A[S][p]: orders of S whose greedy match ends at p; Bk[S][p]: orders of S contained after p */
static vector<int> table(const string&s){int m=s.size();vector<array<int,13>>x(m+2);x[m].fill(m+1);x[m+1].fill(m+1);for(int i=m-1;i>=0;i--){x[i]=x[i+1];x[i][s[i]-'a']=i+1;}
 for(int S=0;S<1<<12;S++){memset(A[S],0,sizeof A[S]);if(!S)A[0][0]=1;for(int t=S;t;t&=t-1){int c=__builtin_ctz(t),q=S^(1<<c);for(int p=0;p<=m;p++)if(A[q][p])A[S][x[p][c+1]]+=A[q][p];}A[S][m+1]=0;for(int p=0;p<=m;p++)A[S][p]%=379;
  for(int p=0;p<=m;p++){if(!S){Bk[S][p]=1;continue;}int z=0;for(int t=S;t;t&=t-1){int c=__builtin_ctz(t),q=x[p][c+1];if(q<=m)z+=Bk[S^(1<<c)][q];}Bk[S][p]=z%379;}}
 vector<int>r;for(int n=4;n<14;n++){int F=(1<<(n-1))-1;vector<long long>c(n+2);for(int S=0;S<=F;S++){int k=__builtin_popcount(S);for(int p=0;p<=m;p++)if(A[S][p]&&x[p][0]<=m)c[k+1]+=A[S][p]*Bk[F^S][x[p][0]];}for(int l=1;l<=n;l++){long long z=0;for(int q=l;q<=n;q++)z+=c[q],r.push_back(z%379);}}return r;}
/* does u contain every word? f[S]: furthest greedy end over all orders of S */
static bool good(const string&u){int n=u.size();static int nx[260][13];for(int c=0;c<N;c++)nx[n][c]=nx[n+1][c]=n+1;for(int i=n-1;i>=0;i--){memcpy(nx[i],nx[i+1],sizeof nx[i]);nx[i][u[i]-'a']=i+1;}
 f[0]=0;for(int s=1;s<1<<N;s++){int k=__builtin_popcount(s),b=0;if((s&1)?k<L:k>=R){f[s]=-1;continue;}for(int t=s;t;t&=t-1){int c=__builtin_ctz(t),p=f[s^(1<<c)];if(p>=0)b=max(b,nx[p][c]);}if(b>n)return 0;f[s]=b;}return 1;}
/* N-1 blocks of the other letters with "a" between blocks L-1..R, then every letter that is not needed is deleted */
static string build(int kind,int ord,int step){string u;int m=N-1;vector<int>o(m);iota(o.begin(),o.end(),1);auto rot=[&](vector<int>&q,int b){rotate(q.begin(),q.begin()+b*step%q.size(),q.end());};
 for(int b=0;b<=m;b++){if(b+1>=L&&b+1<=R)u+='a';if(b==m)break;vector<int>q=o;if(kind==0)rot(q,b);else if(kind==1){if(b&1)reverse(q.begin(),q.end());rot(q,b);}else if(kind==3){q.push_back(m+1);rot(q,b);q.erase(find(q.begin(),q.end(),m+1));}
  else{q.pop_back();rot(q,b);if((step-1)%2)q.insert(q.begin()+(b%2?0:q.size()),m);else q.insert(q.begin()+q.size()/2,m);}for(int x:q)u+='a'+x;}
 auto cut=[&](int i){string q=u;q.erase(i,1);if(!good(q))return false;u=q;return true;};
 for(bool any=1;any;){any=0;if(ord==0)for(int i=0;i<(int)u.size();)if(cut(i))any=1;else i++;else if(ord==1)for(int i=u.size()-1;i>=0;i--)any|=cut(i);
  else if(ord==2)for(int i=0,j=u.size()-1;i<=j;){if(cut(i))any=1,j--;else i++;if(i>j)break;any|=cut(j--);}else{int c=u.size()/2;for(int i=c;i>=0;i--)if(cut(i))any=1,c--;for(int i=max(c,0);i<(int)u.size();)if(cut(i))any=1;else i++;}}
 return u;}
string solve(){if(T.empty()){for(int n=4;n<14;n++)for(int l=1;l<=n;l++)for(int r=l;r<=n;r++)T.push_back({n,l,r});t1=table(Q1);t2=table(Q2);}
 int a=ask(Q1),b=-1;if(count(t1.begin(),t1.end(),a)>1)b=ask(Q2);for(size_t i=0;i<T.size();i++)if(t1[i]==a&&(b<0||t2[i]==b))N=T[i][0],L=T[i][1],R=T[i][2];
 string best(999,'a');for(int z:{57,77,41,70,86,35,134,51,32,79,147,64,73,19,146,89}){string u=build(z%4+(z%4>1),z/4%4,z/16+1);if(u.size()<best.size())best=u;}return best;}
'''
B['tst25perm'] = r'''#include <bits/stdc++.h>
using namespace std;int main(){int n,q;cin>>n>>q;vector<int>p(n);for(int&x:p)cin>>x;vector<vector<int>>d(n);for(int s=0;s<n;s++){d[s].assign(n,-1);d[s][s]=0;queue<int>k;k.push(s);while(k.size()){int u=k.front();k.pop();for(int v=0;v<n;v++)if(d[s][v]<0&&(long long)(u-v)*(p[u]-p[v])<0)d[s][v]=d[s][u]+1,k.push(v);}}while(q--){int u,l,r;cin>>u>>l>>r;long long z=0;for(int x:d[u-1])if(x>=l&&x<=r)z+=x;cout<<z<<"\n";}}
'''
