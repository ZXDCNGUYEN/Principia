# C++ reference (and brute) solutions for the olympiad archive. Each value is C++17 source.
HDR = "#include <bits/stdc++.h>\nusing namespace std;\ntypedef long long ll;\n"
R = {}
B = {}

R['triangle'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<vector<ll>>a(n);for(int i=0;i<n;i++){a[i].resize(i+1);for(auto&x:a[i])scanf("%lld",&x);}
for(int i=n-2;i>=0;i--)for(int j=0;j<=i;j++)a[i][j]+=max(a[i+1][j],a[i+1][j+1]);printf("%lld\n",a[0][0]);}
'''
B['triangle'] = HDR + r'''
int n;vector<vector<ll>>a;ll go(int i,int j){if(i==n)return 0;return a[i][j]+max(go(i+1,j),go(i+1,j+1));}
int main(){scanf("%d",&n);a.resize(n);for(int i=0;i<n;i++){a[i].resize(i+1);for(auto&x:a[i])scanf("%lld",&x);}printf("%lld\n",go(0,0));}
'''

R['game'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<ll>a(n);ll s=0;for(auto&x:a){scanf("%lld",&x);s+=x;}
vector<ll>d(n);for(int i=n-1;i>=0;i--){d[i]=a[i];for(int j=i+1;j<n;j++)d[j]=max(a[i]-d[j],a[j]-d[j-1]);}
ll p=(s+d[n-1])/2;printf("%lld %lld\n",p,s-p);}
'''
B['game'] = HDR + r'''
int n;vector<ll>a;map<pair<int,int>,ll>M;ll best(int i,int j){if(i>j)return 0;auto k=make_pair(i,j);if(M.count(k))return M[k];
ll s=0;for(int t=i;t<=j;t++)s+=a[t];ll r=max(s-best(i+1,j),s-best(i,j-1));return M[k]=r;}
int main(){scanf("%d",&n);a.resize(n);ll s=0;for(auto&x:a){scanf("%lld",&x);s+=x;}ll p=best(0,n-1);printf("%lld %lld\n",p,s-p);}
'''

R['palindrome'] = HDR + r'''
int main(){int n;static char s[6000];scanf("%d %s",&n,s);vector<int>d(n+1),p(n+1);
// LCS of s and reverse(s)
for(int i=1;i<=n;i++){swap(d,p);d[0]=0;for(int j=1;j<=n;j++)d[j]=(s[i-1]==s[n-j])?p[j-1]+1:max(p[j],d[j-1]);}
printf("%d\n",n-d[n]);}
'''
B['palindrome'] = HDR + r'''
string s;map<pair<int,int>,int>M;int f(int i,int j){if(i>=j)return 0;auto k=make_pair(i,j);if(M.count(k))return M[k];
int r=s[i]==s[j]?f(i+1,j-1):1+min(f(i+1,j),f(i,j-1));return M[k]=r;}
int main(){int n;cin>>n>>s;printf("%d\n",f(0,n-1));}
'''

R['mobiles'] = HDR + r'''
int S;vector<vector<ll>>t;void upd(int x,int y,ll v){for(int i=x+1;i<=S;i+=i&-i)for(int j=y+1;j<=S;j+=j&-j)t[i][j]+=v;}
ll q(int x,int y){ll r=0;for(int i=x;i>0;i-=i&-i)for(int j=y;j>0;j-=j&-j)r+=t[i][j];return r;}
int main(){int c;while(scanf("%d",&c)==1){if(c==0){scanf("%d",&S);t.assign(S+1,vector<ll>(S+1,0));}
else if(c==1){int x,y;ll a;scanf("%d %d %lld",&x,&y,&a);upd(x,y,a);}
else if(c==2){int l,b,r,tt;scanf("%d %d %d %d",&l,&b,&r,&tt);printf("%lld\n",q(r+1,tt+1)-q(l,tt+1)-q(r+1,b)+q(l,b));}
else break;}}
'''
B['mobiles'] = HDR + r'''
int main(){int c,S=0;vector<vector<ll>>a;while(scanf("%d",&c)==1){if(c==0){scanf("%d",&S);a.assign(S,vector<ll>(S,0));}
else if(c==1){int x,y;ll v;scanf("%d %d %lld",&x,&y,&v);a[x][y]+=v;}
else if(c==2){int l,b,r,t;scanf("%d %d %d %d",&l,&b,&r,&t);ll s=0;for(int i=l;i<=r;i++)for(int j=b;j<=t;j++)s+=a[i][j];printf("%lld\n",s);}else break;}}
'''

R['batch'] = HDR + r'''
int main(){int n;ll S;scanf("%d %lld",&n,&S);vector<ll>T(n+2),F(n+2),st(n+2,0),sf(n+2,0);for(int i=1;i<=n;i++)scanf("%lld %lld",&T[i],&F[i]);
for(int i=n;i>=1;i--){st[i]=st[i+1]+T[i];sf[i]=sf[i+1]+F[i];}
// dp[i]=min_{j>i} dp[j]+(S+st[i]-st[j])*sf[i]; lines in st[j]: CHT with deque (slopes -st[j] decreasing as j decreases? use Li Chao-free O(n^2) is fine for n<=10000)
vector<ll>dp(n+2,0);for(int i=n;i>=1;i--){ll b=LLONG_MAX;for(int j=i+1;j<=n+1;j++)b=min(b,dp[j]+(S+st[i]-st[j])*sf[i]);dp[i]=b;}printf("%lld\n",dp[1]);}
'''
B['batch'] = HDR + r'''
int main(){int n;ll S;scanf("%d %lld",&n,&S);vector<ll>T(n),F(n);for(int i=0;i<n;i++)scanf("%lld %lld",&T[i],&F[i]);
ll best=LLONG_MAX;for(int m=0;m<(1<<(n-1));m++){ll t=0,cost=0;int s=0;for(int i=0;i<n;i++){bool end=(i==n-1)||((m>>i)&1);if(end){t+=S;for(int k=s;k<=i;k++)t+=T[k];for(int k=s;k<=i;k++)cost+=t*F[k];s=i+1;}}best=min(best,cost);}printf("%lld\n",best);}
'''

R['miners'] = HDR + r'''
int val(int a,int b,int c){int m=0;if(a)m|=1<<a;if(b)m|=1<<b;if(c)m|=1<<c;return __builtin_popcount(m);}
int main(){int n;static char s[200005];scanf("%d %s",&n,s);vector<int>dp(256,-1),nd(256);dp[0]=0;
for(int i=0;i<n;i++){int f=s[i]=='M'?1:(s[i]=='F'?2:3);fill(nd.begin(),nd.end(),-1);
for(int st=0;st<256;st++){if(dp[st]<0)continue;int a1=st&3,a2=(st>>2)&3,b1=(st>>4)&3,b2=(st>>6)&3;
int g=val(f,a1,a2);int ns=(f)|(a1<<2)|(b1<<4)|(b2<<6);nd[ns]=max(nd[ns],dp[st]+g);
g=val(f,b1,b2);ns=a1|(a2<<2)|(f<<4)|(b1<<6);nd[ns]=max(nd[ns],dp[st]+g);}swap(dp,nd);}
printf("%d\n",*max_element(dp.begin(),dp.end()));}
'''
B['miners'] = HDR + r'''
int val(vector<int>&h){int m=0;int k=h.size();for(int i=max(0,k-3);i<k;i++)m|=1<<h[i];return __builtin_popcount(m);}
int main(){int n;string s;cin>>n>>s;int best=0;for(int m=0;m<(1<<n);m++){vector<int>A,B;int t=0;for(int i=0;i<n;i++){int f=s[i]=='M'?1:(s[i]=='F'?2:3);if((m>>i)&1){A.push_back(f);t+=val(A);}else{B.push_back(f);t+=val(B);}}best=max(best,t);}printf("%d\n",best);}
'''

R['islands'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<int>nx(n+1),indeg(n+1,0);vector<ll>w(n+1),d(n+1,0),td(n+1,0);
for(int i=1;i<=n;i++){scanf("%d %lld",&nx[i],&w[i]);indeg[nx[i]]++;}
queue<int>q;for(int i=1;i<=n;i++)if(!indeg[i])q.push(i);
while(!q.empty()){int u=q.front();q.pop();int v=nx[u];ll c=d[u]+w[u];td[v]=max(td[v],max(td[u],d[v]+c));d[v]=max(d[v],c);if(--indeg[v]==0)q.push(v);}
ll ans=0;vector<char>seen(n+1,0);
for(int s=1;s<=n;s++){if(indeg[s]==0||seen[s])continue;vector<int>cyc;int u=s;while(!seen[u]){seen[u]=1;cyc.push_back(u);u=nx[u];}
int k=cyc.size();ll best=0;for(int x:cyc)best=max(best,td[x]);
vector<ll>p(k);p[0]=0;for(int i=1;i<k;i++)p[i]=p[i-1]+w[cyc[i-1]];ll C=p[k-1]+w[cyc[k-1]];
ll m1=LLONG_MIN/4,m2=LLONG_MIN/4;for(int j=0;j<k;j++){ll dj=d[cyc[j]];if(j>0){best=max(best,dj+p[j]+m1);best=max(best,dj-p[j]+C+m2);}m1=max(m1,d[cyc[j]]-p[j]);m2=max(m2,d[cyc[j]]+p[j]);}
ans+=best;}printf("%lld\n",ans);}
'''
B['islands'] = HDR + r'''
int n;vector<vector<array<ll,3>>>g;vector<char>vis;ll best;void dfs(int u,ll len){best=max(best,len);vis[u]=1;for(auto&e:g[u])if(!vis[e[0]])dfs(e[0],len+e[1]);vis[u]=0;}
int main(){scanf("%d",&n);g.resize(n+1);for(int i=1;i<=n;i++){int j;ll l;scanf("%d %lld",&j,&l);g[i].push_back({j,l,i});g[j].push_back({i,l,i});}
vector<int>comp(n+1,-1);int c=0;for(int i=1;i<=n;i++)if(comp[i]<0){queue<int>q;q.push(i);comp[i]=c;while(!q.empty()){int u=q.front();q.pop();for(auto&e:g[u])if(comp[e[0]]<0){comp[e[0]]=c;q.push(e[0]);}}c++;}
vector<ll>cb(c,0);vis.assign(n+1,0);for(int i=1;i<=n;i++){best=0;dfs(i,0);cb[comp[i]]=max(cb[comp[i]],best);}ll a=0;for(ll x:cb)a+=x;printf("%lld\n",a);}
'''

R['raisins'] = HDR + r'''
int n,m;int P[52][52];static int M[51][51][51][51];
int sum(int a,int b,int c,int d){return P[c][d]-P[a][d]-P[c][b]+P[a][b];}
int f(int a,int b,int c,int d){if(c-a==1&&d-b==1)return 0;int&r=M[a][b][c][d];if(r>=0)return r;int best=INT_MAX;
for(int x=a+1;x<c;x++)best=min(best,f(a,b,x,d)+f(x,b,c,d));for(int y=b+1;y<d;y++)best=min(best,f(a,b,c,y)+f(a,y,c,d));return r=best+sum(a,b,c,d);}
int main(){scanf("%d %d",&n,&m);for(int i=1;i<=n;i++)for(int j=1;j<=m;j++){int x;scanf("%d",&x);P[i][j]=P[i-1][j]+P[i][j-1]-P[i-1][j-1]+x;}
memset(M,-1,sizeof M);printf("%d\n",f(0,0,n,m));}
'''

R['poi'] = HDR + r'''
int main(){int n,t,p;scanf("%d %d %d",&n,&t,&p);vector<vector<int>>a(n,vector<int>(t));vector<int>pts(t,0);
for(int i=0;i<n;i++)for(int j=0;j<t;j++){scanf("%d",&a[i][j]);if(!a[i][j])pts[j]++;}
vector<ll>sc(n,0);vector<int>cnt(n,0);for(int i=0;i<n;i++)for(int j=0;j<t;j++)if(a[i][j]){sc[i]+=pts[j];cnt[i]++;}
int me=p-1,rank=1;for(int i=0;i<n;i++){if(i==me)continue;if(sc[i]>sc[me]||(sc[i]==sc[me]&&(cnt[i]>cnt[me]||(cnt[i]==cnt[me]&&i<me))))rank++;}
printf("%lld %d\n",sc[me],rank);}
'''

R['quality'] = HDR + r'''
int main(){int R,C,H,W;scanf("%d %d %d %d",&R,&C,&H,&W);vector<vector<int>>q(R,vector<int>(C));for(auto&r:q)for(auto&x:r)scanf("%d",&x);
int lo=1,hi=R*C;vector<vector<int>>P(R+1,vector<int>(C+1));int need=(H*W)/2+1;
while(lo<hi){int mid=(lo+hi)/2;for(int i=0;i<R;i++)for(int j=0;j<C;j++)P[i+1][j+1]=P[i][j+1]+P[i+1][j]-P[i][j]+(q[i][j]<=mid);
bool ok=false;for(int i=H;i<=R&&!ok;i++)for(int j=W;j<=C;j++)if(P[i][j]-P[i-H][j]-P[i][j-W]+P[i-H][j-W]>=need){ok=true;break;}
if(ok)hi=mid;else lo=mid+1;}printf("%d\n",lo);}
'''
B['quality'] = HDR + r'''
int main(){int R,C,H,W;scanf("%d %d %d %d",&R,&C,&H,&W);vector<vector<int>>q(R,vector<int>(C));for(auto&r:q)for(auto&x:r)scanf("%d",&x);
int best=INT_MAX;for(int i=0;i+H<=R;i++)for(int j=0;j+W<=C;j++){vector<int>v;for(int a=i;a<i+H;a++)for(int b=j;b<j+W;b++)v.push_back(q[a][b]);sort(v.begin(),v.end());best=min(best,v[v.size()/2]);}printf("%d\n",best);}
'''

R['ricehub'] = HDR + r'''
int main(){int n;ll L,Bud;scanf("%d %lld %lld",&n,&L,&Bud);vector<ll>x(n),P(n+1,0);for(int i=0;i<n;i++){scanf("%lld",&x[i]);P[i+1]=P[i]+x[i];}
auto cost=[&](int l,int r){int m=(l+r)/2;return x[m]*(m-l)-(P[m]-P[l])+(P[r+1]-P[m+1])-x[m]*(r-m);};
int best=0,l=0;for(int r=0;r<n;r++){while(cost(l,r)>Bud)l++;best=max(best,r-l+1);}printf("%d\n",best);}
'''
B['ricehub'] = HDR + r'''
int main(){int n;ll L,Bud;scanf("%d %lld %lld",&n,&L,&Bud);vector<ll>x(n);for(auto&v:x)scanf("%lld",&v);int best=0;
for(int i=0;i<n;i++){ll h=x[i];vector<ll>c;for(auto v:x)c.push_back(llabs(v-h));sort(c.begin(),c.end());ll s=0;int k=0;for(auto v:c){if(s+v>Bud)break;s+=v;k++;}best=max(best,k);}printf("%d\n",best);}
'''

R['race'] = HDR + r'''
int n,K;vector<vector<pair<int,int>>>g;vector<int>sz;vector<char>rem;vector<int>bestE;vector<int>touched;int ans=INT_MAX;
int calcsz(int u,int p){sz[u]=1;for(auto[v,w]:g[u])if(v!=p&&!rem[v])sz[u]+=calcsz(v,u);return sz[u];}
int cent(int u,int p,int tot){for(auto[v,w]:g[u])if(v!=p&&!rem[v]&&sz[v]*2>tot)return cent(v,u,tot);return u;}
void collect(int u,int p,ll d,int e,vector<pair<int,int>>&out){if(d>K)return;out.push_back({(int)d,e});for(auto[v,w]:g[u])if(v!=p&&!rem[v])collect(v,u,d+w,e+1,out);}
void solve(int u){int c=cent(u,-1,calcsz(u,-1));rem[c]=1;bestE[0]=0;touched.push_back(0);
for(auto[v,w]:g[c]){if(rem[v])continue;vector<pair<int,int>>cur;collect(v,c,w,1,cur);for(auto[d,e]:cur)if(bestE[K-d]<INT_MAX)ans=min(ans,bestE[K-d]+e);
for(auto[d,e]:cur){if(bestE[d]==INT_MAX)touched.push_back(d);bestE[d]=min(bestE[d],e);}}
for(int d:touched)bestE[d]=INT_MAX;touched.clear();for(auto[v,w]:g[c])if(!rem[v])solve(v);}
int main(){scanf("%d %d",&n,&K);g.resize(n);sz.resize(n);rem.assign(n,0);bestE.assign(K+1,INT_MAX);for(int i=0;i<n-1;i++){int a,b,w;scanf("%d %d %d",&a,&b,&w);g[a].push_back({b,w});g[b].push_back({a,w});}
solve(0);printf("%d\n",ans==INT_MAX?-1:ans);}
'''
B['race'] = HDR + r'''
int n,K;vector<vector<pair<int,int>>>g;int ans=INT_MAX;void dfs(int u,int p,ll d,int e){if(d==K)ans=min(ans,e);if(d>=K)return;for(auto[v,w]:g[u])if(v!=p)dfs(v,u,d+w,e+1);}
int main(){scanf("%d %d",&n,&K);g.resize(n);for(int i=0;i<n-1;i++){int a,b,w;scanf("%d %d %d",&a,&b,&w);g[a].push_back({b,w});g[b].push_back({a,w});}for(int i=0;i<n;i++)dfs(i,-1,0,0);printf("%d\n",ans==INT_MAX?-1:ans);}
'''

R['dreaming'] = HDR + r'''
int n,m;ll L;vector<vector<pair<int,ll>>>g;
int main(){scanf("%d %d %lld",&n,&m,&L);g.resize(n);for(int i=0;i<m;i++){int a,b;ll t;scanf("%d %d %lld",&a,&b,&t);g[a].push_back({b,t});g[b].push_back({a,t});}
vector<int>comp(n,-1);vector<ll>d1(n),d2(n);ll diam=0;vector<ll>rad;
auto bfs=[&](int s,vector<ll>&d,vector<int>&nodes){nodes.clear();d[s]=0;nodes.push_back(s);vector<int>st{s};vector<int>par(0);
 // iterative dfs with parent via map of visited flag in d (use -1)
 for(size_t h=0;h<nodes.size();h++){int u=nodes[h];for(auto[v,w]:g[u])if(d[v]<0){d[v]=d[u]+w;nodes.push_back(v);}}};
vector<ll>D(n,-1),E(n,-1),F(n,-1);vector<int>nodes;
for(int s=0;s<n;s++){if(D[s]>=0)continue;bfs(s,D,nodes);int a=s;for(int u:nodes)if(D[u]>D[a])a=u;bfs(a,E,nodes);int b=a;for(int u:nodes)if(E[u]>E[b])b=u;bfs(b,F,nodes);
 diam=max(diam,E[b]);ll r=LLONG_MAX;for(int u:nodes)r=min(r,max(E[u],F[u]));rad.push_back(r);}
sort(rad.rbegin(),rad.rend());ll ans=diam;if(rad.size()>=2)ans=max(ans,rad[0]+rad[1]+L);if(rad.size()>=3)ans=max(ans,rad[1]+rad[2]+2*L);printf("%lld\n",ans);}
'''

R['wall'] = HDR + r'''
int n;vector<int>lo,hi;
void app(int x,int a,int b){lo[x]=min(max(lo[x],a),b);hi[x]=min(max(hi[x],a),b);}
void push(int x){app(2*x,lo[x],hi[x]);app(2*x+1,lo[x],hi[x]);lo[x]=0;hi[x]=INT_MAX;}
void upd(int x,int l,int r,int ql,int qr,int a,int b){if(qr<l||r<ql)return;if(ql<=l&&r<=qr){app(x,a,b);return;}push(x);int m=(l+r)/2;upd(2*x,l,m,ql,qr,a,b);upd(2*x+1,m+1,r,ql,qr,a,b);}
void out(int x,int l,int r,vector<int>&res){if(l==r){res[l]=min(max(0,lo[x]),hi[x]);return;}push(x);int m=(l+r)/2;out(2*x,l,m,res);out(2*x+1,m+1,r,res);}
int main(){int k;scanf("%d %d",&n,&k);lo.assign(4*n,0);hi.assign(4*n,INT_MAX);for(int i=0;i<k;i++){int op,l,r,h;scanf("%d %d %d %d",&op,&l,&r,&h);if(op==1)upd(1,0,n-1,l,r,h,INT_MAX);else upd(1,0,n-1,l,r,0,h);}
vector<int>res(n);out(1,0,n-1,res);string s;for(int v:res){s+=to_string(v);s+='\n';}fputs(s.c_str(),stdout);}
'''
B['wall'] = HDR + r'''
int main(){int n,k;scanf("%d %d",&n,&k);vector<int>a(n,0);for(int i=0;i<k;i++){int op,l,r,h;scanf("%d %d %d %d",&op,&l,&r,&h);for(int j=l;j<=r;j++)a[j]=op==1?max(a[j],h):min(a[j],h);}for(int v:a)printf("%d\n",v);}
'''

R['shoes'] = HDR + r'''
int N;vector<int>bit;void add(int i,int v){for(i++;i<=N;i+=i&-i)bit[i]+=v;}int sum(int i){int r=0;for(i++;i>0;i-=i&-i)r+=bit[i];return r;}
int main(){int n;scanf("%d",&n);N=2*n;vector<int>s(N);for(auto&x:s)scanf("%d",&x);bit.assign(N+1,0);for(int i=0;i<N;i++)add(i,1);
map<int,deque<int>>pos;for(int i=0;i<N;i++)pos[s[i]].push_back(i);vector<char>used(N,0);ll ans=0;
for(int i=0;i<N;i++){if(used[i])continue;pos[s[i]].pop_front();int j=pos[-s[i]].front();pos[-s[i]].pop_front();
 ans+=sum(j-1)-sum(i);if(s[i]>0)ans++;used[i]=used[j]=1;add(i,-1);add(j,-1);}printf("%lld\n",ans);}
'''
B['shoes'] = HDR + r'''
int main(){int n;scanf("%d",&n);vector<int>s(2*n);for(auto&x:s)scanf("%d",&x);map<vector<int>,int>D;queue<vector<int>>q;D[s]=0;q.push(s);
while(!q.empty()){auto u=q.front();q.pop();bool ok=true;for(int i=0;i<n;i++)if(!(u[2*i]<0&&u[2*i+1]==-u[2*i]))ok=false;if(ok){printf("%d\n",D[u]);return 0;}
for(int i=0;i+1<2*n;i++){auto v=u;swap(v[i],v[i+1]);if(!D.count(v)){D[v]=D[u]+1;q.push(v);}}}}
'''
