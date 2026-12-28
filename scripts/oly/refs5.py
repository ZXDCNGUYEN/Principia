# Batch 4: VOI 2026 (both days). R = reference, B = independent brute force.
from refs1 import HDR, R, B

# Bulb i gets a cw and b ccw turns, a+b<=T, a-b fixed mod 3; the sums must be (TX, TY). Feasibility for a fixed T is a
# constant number of inequalities (one pair per corner of the triangle a,b,T-a-b >= 0) plus one congruence.
R['voi26light'] = HDR + r'''
int main(){int n,q,X,Y;scanf("%d %d %d %d",&n,&q,&X,&Y);vector<array<int,3>>p(n+1);p[0]={0,0,0};for(int i=1;i<=n;i++){int s;scanf("%d",&s);p[i]=p[i-1];p[i][(3-s)%3]++;}
while(q--){int l,r;scanf("%d %d",&l,&r);int c[3];for(int k=0;k<3;k++)c[k]=p[r][k]-p[l-1][k];int m=r-l+1,ans=-1;
if(c[0]==m){puts("0");continue;}
int lo=max({1,(2*c[1]+c[2]+2*X+Y-1)/(2*X+Y),(c[1]+2*c[2]+X+2*Y-1)/(X+2*Y)});
auto corner=[&](int P,int Q,int sh){int m1=c[(1+sh)%3],m2=c[(2+sh)%3];return 2*P+Q>=2*m1+m2&&P+2*Q>=m1+2*m2;};
for(int T=lo;T<=lo+60;T++){if(((T*(X-Y)-c[1]+c[2])%3+3)%3)continue;int A=T*X,B=T*Y,C=T*(m-X-Y);
if(corner(A,B,0)&&corner(B,C,T%3)&&corner(C,A,(3-T%3)%3)){ans=T;break;}}
printf("%d\n",ans);}}
'''
B['voi26light'] = HDR + r'''
int main(){int n,q,X,Y;cin>>n>>q>>X>>Y;vector<int>a(n);for(int&x:a)cin>>x;while(q--){int l,r;cin>>l>>r;int m=r-l+1,S=1;for(int i=0;i<m;i++)S*=3;vector<int>d(S,-1);int s=0;for(int i=l-1;i<r;i++)s=s*3+a[i];
vector<vector<int>>op;for(int t=0;t<S;t++){int u=0,v=0,z=t;vector<int>o;for(int i=0;i<m;i++){int g=z%3;z/=3;o.push_back(g);u+=g==1;v+=g==2;}if(u==X&&v==Y)op.push_back(o);}
queue<int>Q;d[s]=0;Q.push(s);while(!Q.empty()&&d[0]<0){int x=Q.front();Q.pop();for(auto&o:op){int z=x,w=0,pw=1;for(int i=0;i<m;i++){w+=(z%3+o[i])%3*pw;z/=3;pw*=3;}if(d[w]<0)d[w]=d[x]+1,Q.push(w);}}
cout<<d[0]<<"\n";}}
'''
R['voi26gift'] = HDR + r'''
struct N{int l,r;ll sc,sw;int bc;ll bw;}t[3000000];int tot=0,n,q;int W[100005],S[100005];
int build(int l,int r){int x=++tot;if(l==r){t[x]={0,0,0,0,1,W[l]};return x;}int m=(l+r)/2;int a=build(l,m),b=build(m+1,r);t[x]={a,b,0,0,t[a].bc+t[b].bc,t[a].bw+t[b].bw};return x;}
int upd(int o,int l,int r,int p){int x=++tot;if(l==r){t[x]={0,0,S[p],(ll)S[p]*W[p],0,0};return x;}int m=(l+r)/2,a=t[o].l,b=t[o].r;if(p<=m)a=upd(a,l,m,p);else b=upd(b,m+1,r,p);t[x]={a,b,t[a].sc+t[b].sc,t[a].sw+t[b].sw,t[a].bc+t[b].bc,t[a].bw+t[b].bw};return x;}
int rt[100005];
bool ok(ll M,ll K,ll T){int x=rt[min(T,100000LL)];ll need=K*T,c=0;if(t[x].sc+T*t[x].bc<need)return false;int l=1,r=n;while(l<r){int m=(l+r)/2,a=t[x].l;ll h=t[a].sc+T*t[a].bc;if(h>=need){x=a;r=m;}else{need-=h;c+=t[a].sw+T*t[a].bw;if(c>M)return false;x=t[x].r;l=m+1;}}return c+need*W[l]<=M;}
int main(){scanf("%d %d",&n,&q);vector<pair<int,int>>v(n);for(auto&x:v)scanf("%d",&x.first);for(auto&x:v)scanf("%d",&x.second);sort(v.begin(),v.end());vector<vector<int>>at(100001);for(int i=1;i<=n;i++)W[i]=v[i-1].first,S[i]=v[i-1].second,at[S[i]].push_back(i);
rt[0]=build(1,n);for(int s=1;s<=100000;s++){rt[s]=rt[s-1];for(int p:at[s])rt[s]=upd(rt[s],1,n,p);}
while(q--){int ty;ll M,K,T;scanf("%d %lld %lld",&ty,&M,&K);if(ty==1){scanf("%lld",&T);puts(T<=M/K&&ok(M,K,T)?"1":"0");}
else{ll lo=0,hi=M/K;while(lo<hi){ll m=(lo+hi+1)/2;if(ok(M,K,m))lo=m;else hi=m-1;}printf("%lld\n",lo);}}}
'''
B['voi26gift'] = HDR + r'''
int main(){int n,q;cin>>n>>q;vector<int>w(n),s(n);for(int&x:w)cin>>x;for(int&x:s)cin>>x;
auto cost=[&](int K,int T){map<vector<int>,ll>cur;cur[s]=0;for(int i=0;i<T;i++){map<vector<int>,ll>nx;for(auto&[c,v]:cur)for(int m=1;m<(1<<n);m++)if(__builtin_popcount(m)==K){auto d=c;ll u=v;bool g=true;for(int j=0;j<n;j++)if(m>>j&1){if(!d[j])g=false;d[j]--;u+=w[j];}if(g){auto it=nx.find(d);if(it==nx.end()||it->second>u)nx[d]=u;}}cur=nx;}ll b=LLONG_MAX;for(auto&x:cur)b=min(b,x.second);return b;};
while(q--){int ty;ll M;int K,T;cin>>ty>>M>>K;if(ty==1){cin>>T;cout<<(cost(K,T)<=M)<<"\n";}else{T=0;while(cost(K,T+1)<=M)T++;cout<<T<<"\n";}}}
'''
R['voi26post'] = HDR + r'''
typedef unsigned long long u;
int main(){int n,q;scanf("%d %d",&n,&q);vector<int>a(n+1);for(int i=1;i<=n;i++)scanf("%d",&a[i]);mt19937_64 g(20260101);map<int,int>last;map<int,u>x;for(int i=1;i<=n;i++)last[a[i]]=i;
vector<u>h(n+1);h[0]=0;for(int i=1;i<=n;i++){u v;if(last[a[i]]==i)v=x[a[i]];else v=g(),x[a[i]]^=v;h[i]=h[i-1]^v;}
vector<u>z(h);sort(z.begin(),z.end());z.erase(unique(z.begin(),z.end()),z.end());vector<int>c(n+1),tot(z.size()),seen(z.size());for(int i=0;i<=n;i++)c[i]=lower_bound(z.begin(),z.end(),h[i])-z.begin(),tot[c[i]]++;
vector<vector<int>>pos(z.size());for(int i=0;i<=n;i++)pos[c[i]].push_back(i);
vector<ll>A(n+2,0);{vector<int>s(z.size());for(int i=0;i<=n;i++){s[c[i]]++;A[i+1]=A[i]+tot[c[i]]-s[c[i]];}}
vector<vector<pair<int,int>>>Q(n+1);for(int i=0;i<q;i++){int l,r;scanf("%d %d",&l,&r);Q[r].push_back({l-1,i});}vector<ll>ans(q);
vector<int>st,lp;vector<ll>pre;
for(int v=0;v<=n;v++){int k=c[v];if(seen[k]){assert(st.back()==k);st.pop_back();lp.pop_back();pre.pop_back();}seen[k]++;if(seen[k]<tot[k]){pre.push_back((pre.empty()?0:pre.back())+(ll)seen[k]*(tot[k]-seen[k]));st.push_back(k);lp.push_back(v);}
for(auto&[l,id]:Q[v]){ll r=A[v+1]-A[l];int i=lower_bound(lp.begin(),lp.end(),l)-lp.begin();if(i<(int)st.size()){int w=st[i];ll in=seen[w]-(lower_bound(pos[w].begin(),pos[w].end(),l)-pos[w].begin());r-=in*(tot[w]-seen[w]);r-=pre.back()-pre[i];}ans[id]=r;}}
for(ll x:ans)printf("%lld\n",x);}
'''
B['voi26post'] = HDR + r'''
int main(){int n,q;cin>>n>>q;vector<int>a(n);for(int&x:a)cin>>x;while(q--){int u,v,c=0;cin>>u>>v;u--;for(int l=u;l<v;l++)for(int r=l;r<v;r++){bool g=true;for(int i=0;i<n;i++)if(i<l||i>r)for(int j=l;j<=r;j++)g&=a[i]!=a[j];c+=g;}cout<<c<<"\n";}}
'''
R['voi26tet'] = HDR + r'''
int f[200005];int F(int x){return f[x]==x?x:f[x]=F(f[x]);}
int main(){int n,q;scanf("%d %d",&n,&q);vector<int>a(n+2),p(q);for(int i=1;i<=n;i++)scanf("%d",&a[i]);vector<char>on(n+2,1);on[0]=on[n+1]=0;for(int&x:p)scanf("%d",&x),on[x]=0;
vector<map<int,int>>m(n+2);vector<ll>sz(n+2,0),eq(n+2,0);ll best=0;auto val=[&](int x){return 1+sz[x]*(sz[x]-1)/2-eq[x];};
auto uni=[&](int x,int y){x=F(x);y=F(y);if(m[x].size()<m[y].size())swap(x,y);for(auto&[k,c]:m[y]){int&d=m[x][k];eq[x]+=(ll)c*d;d+=c;}eq[x]+=eq[y];sz[x]+=sz[y];f[y]=x;m[y].clear();};
auto add=[&](int i){f[i]=i;m[i][a[i]]=1;sz[i]=1;};
for(int i=1;i<=n;i++)if(on[i]){add(i);if(on[i-1])uni(i,i-1);}for(int i=1;i<=n;i++)if(on[i])best=max(best,val(F(i)));
vector<ll>r(q);for(int j=q-1;j>=0;j--){r[j]=best;int i=p[j];on[i]=1;add(i);if(on[i-1])uni(i,i-1);if(on[i+1])uni(i,i+1);best=max(best,val(F(i)));}
for(ll x:r)printf("%lld\n",x);}
'''
B['voi26tet'] = HDR + r'''
int main(){int n,q;cin>>n>>q;vector<int>a(n);for(int&x:a)cin>>x;while(q--){int p;cin>>p;a[p-1]=0;size_t b=0;for(int i=0;i<n;){if(!a[i]){i++;continue;}int j=i;while(j<n&&a[j])j++;vector<int>v(a.begin()+i,a.begin()+j);set<vector<int>>s{v};for(size_t l=0;l<v.size();l++)for(size_t r=l+2;r<=v.size();r++){auto w=v;reverse(w.begin()+l,w.begin()+r);s.insert(w);}b=max(b,s.size());i=j;}cout<<b<<"\n";}}
'''
R['voi26pine'] = HDR + r'''
const int V=200000;int n,q,sz,mx[1<<19],val[1<<18],bit[V+2];ll sum=0;int tin[200005],top_[200005],par[200005],dep[200005],heavy[200005],siz[200005];
void add(int x,int d){for(x++;x<=V+1;x+=x&-x)bit[x]+=d;}int pre(int x){int r=0;for(x++;x;x-=x&-x)r+=bit[x];return r;}
void md(int x,int l,int r,int a,int b,int w){if(b<l||r<a||mx[x]<w)return;if(l==r){add(mx[x],-1);sum-=mx[x];mx[x]%=w;sum+=mx[x];add(mx[x],1);return;}int m=(l+r)/2;md(2*x,l,m,a,b,w);md(2*x+1,m+1,r,a,b,w);mx[x]=max(mx[2*x],mx[2*x+1]);}
int main(){scanf("%d %d",&n,&q);vector<int>a(n+1);for(int i=1;i<=n;i++)scanf("%d",&a[i]),add(a[i],1),sum+=a[i];vector<vector<int>>g(n+1);for(int i=1;i<n;i++){int u,v;scanf("%d %d",&u,&v);g[u].push_back(v);g[v].push_back(u);}
vector<int>o{1};for(int i=0;i<(int)o.size();i++){int u=o[i];for(int v:g[u])if(v!=par[u])par[v]=u,dep[v]=dep[u]+1,o.push_back(v);}
for(int i=n-1;i>=0;i--){int u=o[i];siz[u]++;siz[par[u]]+=siz[u];if(par[u]&&(!heavy[par[u]]||siz[u]>siz[heavy[par[u]]]))heavy[par[u]]=u;}
int c=0;for(int u:o)if(u==1||heavy[par[u]]!=u)for(int v=u;v;v=heavy[v])top_[v]=u,tin[v]=c++;
sz=1;while(sz<n)sz*=2;for(int i=1;i<=n;i++)mx[sz+tin[i]]=a[i];for(int i=sz-1;i;i--)mx[i]=max(mx[2*i],mx[2*i+1]);
for(int t=1;t<=q;t++){int x,y,w;scanf("%d %d %d",&x,&y,&w);while(top_[x]!=top_[y]){if(dep[top_[x]]<dep[top_[y]])swap(x,y);md(1,0,sz-1,tin[top_[x]],tin[x],w);x=par[top_[x]];}if(tin[x]>tin[y])swap(x,y);md(1,0,sz-1,tin[x],tin[y],w);
ll r=sum;for(int k=t;k<=V&&k<=mx[1];k+=t)r-=(ll)t*(n-pre(k-1));printf("%lld\n",r);}}
'''
B['voi26pine'] = HDR + r'''
int main(){int n,q;cin>>n>>q;vector<int>a(n+1);for(int i=1;i<=n;i++)cin>>a[i];vector<vector<int>>g(n+1);for(int i=1;i<n;i++){int u,v;cin>>u>>v;g[u].push_back(v);g[v].push_back(u);}
for(int t=1;t<=q;t++){int x,y,w;cin>>x>>y>>w;function<bool(int,int)>go=[&](int u,int p){bool h=u==y;for(int v:g[u])if(v!=p&&go(v,u))h=true;if(h)a[u]%=w;return h;};go(x,0);ll s=0;for(int i=1;i<=n;i++)s+=a[i]%t;cout<<s<<"\n";}}
'''
# Euclidean Steiner tree: Melzak construction on every subset (terminals are in convex position, so a full tree is a binary
# tree over consecutive terminals), then a subset DP glues full components at shared terminals.
R['voi26camp'] = HDR + r'''
typedef complex<double> P;const double EPS=1e-7;
struct T{P e;int l,r,id;};struct E{P a,b;};int k;vector<P>p;
vector<T>pool;vector<int>lst[10][10];
bool place(int x,P root,vector<E>&out){T&t=pool[x];if(t.l<0){out.push_back({root,t.e});return true;}
P a=pool[t.l].e,b=pool[t.r].e,o=(a+b+t.e)/3.0,d=root-t.e;double L=abs(d);if(L<EPS)return false;d/=L;P w=o-t.e;double h=2*(w.real()*d.real()+w.imag()*d.imag());if(h<=EPS||h>=L-EPS)return false;P s=t.e+d*h;
if(abs(s-a)<EPS||abs(s-b)<EPS||abs(abs(s-a)+abs(s-b)-h)>EPS)return false;out.push_back({root,s});return place(t.l,s,out)&&place(t.r,s,out);}
int main(){double A;scanf("%d",&k);p.resize(k);for(auto&x:p){double g;scanf("%lf",&g);x=polar(100.0,g*3.14159265359/180);}scanf("%lf",&A);
int F=1<<k;vector<double>f(F,1e18);vector<vector<E>>sol(F);const P R=polar(1.0,-acos(-1.0)/3);
for(int i=0;i<k;i++)f[1<<i]=0;
vector<int>ord;for(int m=1;m<F;m++)ord.push_back(m);sort(ord.begin(),ord.end(),[](int a,int b){return make_pair(__builtin_popcount(a),a)<make_pair(__builtin_popcount(b),b);});
for(int m:ord){vector<int>v;for(int i=0;i<k;i++)if(m>>i&1)v.push_back(i);int c=v.size();if(c<2)continue;
pool.clear();for(int i=0;i<c-1;i++)for(int j=0;j<c-1;j++)lst[i][j].clear();
for(int len=1;len<c;len++)for(int i=0;i+len<c;i++){int j=i+len-1;if(len==1){lst[i][j].push_back(pool.size());pool.push_back({p[v[i]],-1,-1,v[i]});continue;}
for(int s=i;s<j;s++)for(int a:lst[i][s])for(int b:lst[s+1][j]){P e=pool[a].e+(pool[b].e-pool[a].e)*R;lst[i][j].push_back(pool.size());pool.push_back({e,a,b,-1});}}
for(int x:lst[0][c-2]){P r=p[v[c-1]];if(abs(r-pool[x].e)>=f[m]-1e-9)continue;vector<E>o;if(place(x,r,o)){double L=0;for(auto&e:o)L+=abs(e.a-e.b);if(L<f[m]-1e-9)f[m]=L,sol[m]=o;}}
for(int a=(m-1)&m;a;a=(a-1)&m)for(int i:v)if(a>>i&1){int b=(m^a)|1<<i;if(b==m||a==(1<<i))continue;if(f[a]+f[b]<f[m]-1e-9){f[m]=f[a]+f[b];sol[m]=sol[a];sol[m].insert(sol[m].end(),sol[b].begin(),sol[b].end());}}}
vector<P>q=p;auto id=[&](P x){for(size_t i=0;i<q.size();i++)if(abs(q[i]-x)<1e-6)return (int)i+1;q.push_back(x);return (int)q.size();};
vector<pair<int,int>>e;for(auto&x:sol[F-1]){int a=id(x.a),b=id(x.b);e.push_back({a,b});}
printf("%d\n",(int)q.size()-k);for(size_t i=k;i<q.size();i++)printf("%.6f %.6f\n",q[i].real(),q[i].imag());for(auto&x:e)printf("%d %d\n",x.first,x.second);}
'''
