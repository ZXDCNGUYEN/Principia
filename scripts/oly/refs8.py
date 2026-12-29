# Batch 7: VOI 2021, VOI 2020 and VOI 2019. R = reference solutions, B = brute force.
from refs6 import H
R, B = {}, {}
# ---- VOI 2021 ----
R['voi21noel'] = H + r'''
int n,d,c[2005],pos[2100];int main(){scanf("%d%d",&n,&d);n*=2;for(int i=0;i<n;i++)scanf("%d",c+i),pos[c[i]]=i;int b=0;vector<vector<int>>m(n);
for(int i=0;i<n;i++){for(int v=max(1,c[i]-d);v<=min(n,c[i]+d);v++)if(pos[v]>i)m[i].push_back(pos[v]);sort(m[i].rbegin(),m[i].rend());}
for(int s=1;s<n;s++){vector<int>t;for(int i=0;i<s;i++)for(int j:m[i]){if(j<s)break;auto it=lower_bound(t.begin(),t.end(),j);if(it==t.end())t.push_back(j);else *it=j;}b=max(b,(int)t.size());}printf("%d\n",b);}
'''
B['voi21noel'] = H + r'''
int main(){int n,d;cin>>n>>d;n*=2;vector<int>c(n);for(int&x:c)cin>>x;int b=0;for(int m=0;m<1<<n;m++){int k=__builtin_popcount(m);if(k%2||k/2<=b)continue;vector<int>v;for(int i=0;i<n;i++)if(m>>i&1)v.push_back(c[i]);k/=2;bool ok=1;for(int i=0;i<k;i++)ok&=abs(v[i]-v[i+k])<=d;if(ok)b=k;}cout<<b;}
'''
R['voi21net'] = H + r'''
int n,k,a,b;vector<int>g[1005];vector<ll>f[1005][5];ll ans;int main(){scanf("%d%d%d%d",&n,&k,&a,&b);for(int i=1,u,v;i<n;i++)scanf("%d%d",&u,&v),g[u].push_back(v),g[v].push_back(u);
vector<int>o={1},p(n+1);for(int h=0;h<(int)o.size();h++)for(int v:g[o[h]])if(v!=p[o[h]])p[v]=o[h],o.push_back(v);
/* f[v][j][s]: j chosen servers below v, s edges connecting them together with v */
for(int h=n-1;h>=0;h--){int v=o[h];for(int j=0;j<=k;j++)f[v][j]={0};f[v][0]={1};f[v][1]={1};int sz=1;
for(int c:g[v])if(c!=p[v]){int cs=f[c][1].size();vector<ll>nw[5];for(int j=0;j<=k;j++)nw[j].assign(sz+cs,0);
for(int i=0;i<=k;i++)for(int j=0;i+j<=k;j++)for(int x=0;x<(int)f[v][i].size();x++)if(f[v][i][x])for(int y=0;y<(int)f[c][j].size();y++)if(f[c][j][y])nw[i+j][x+y+(j>0)]+=f[v][i][x]*f[c][j][y];
for(int y=0;y<(int)f[c][k].size();y++)if(y+1>=a&&y+1<=b)ans-=f[c][k][y];
for(int j=0;j<=k;j++)f[v][j]=nw[j],vector<ll>().swap(f[c][j]);sz+=cs;}
for(int s=a;s<=b&&s<(int)f[v][k].size();s++)ans+=f[v][k][s];}printf("%lld\n",ans);}
'''
B['voi21net'] = H + r'''
int main(){int n,k,a,b;cin>>n>>k>>a>>b;vector<int>x(n),y(n);for(int i=1;i<n;i++){cin>>x[i]>>y[i];x[i]--;y[i]--;}ll r=0;for(int m=0;m<1<<n;m++)if(__builtin_popcount(m)==k){int e=0;
for(int i=1;i<n;i++){int s=1<<x[i];for(int t=0;t<n;t++)for(int j=1;j<n;j++)if(j!=i&&((s>>x[j]&1)||(s>>y[j]&1)))s|=1<<x[j]|1<<y[j];e+=(s&m)&&(m&~s);}r+=e>=a&&e<=b;}cout<<r;}
'''
R['voi21or'] = H + r'''
const ll M=1e9+7;const int S=1<<20;int f[S];ll w(ll a,ll e){ll r=1;for(;e;e/=2,a=a*a%M)if(e&1)r=r*a%M;return r;}
int main(){int n,k,L,Rr;scanf("%d%d%d%d",&n,&k,&L,&Rr);for(int i=0,x;i<n;i++)scanf("%d",&x),f[x]++;for(int b=0;b<20;b++)for(int m=0;m<S;m++)if(m>>b&1)f[m]+=f[m^1<<b];
vector<ll>F(n+1,1),I(n+1);for(int i=1;i<=n;i++)F[i]=F[i-1]*i%M;I[n]=w(F[n],M-2);for(int i=n;i;i--)I[i-1]=I[i]*i%M;
for(int m=0;m<S;m++)f[m]=f[m]<k?0:F[f[m]]*I[k]%M*I[f[m]-k]%M;for(int b=0;b<20;b++)for(int m=0;m<S;m++)if(m>>b&1){f[m]-=f[m^1<<b];if(f[m]<0)f[m]+=M;}
ll r=0;for(int v=L;v<=Rr;v++)if(v%3==0)r+=f[v];printf("%lld\n",r%M);}
'''
B['voi21or'] = H + r'''
int main(){int n,k,l,r;cin>>n>>k>>l>>r;vector<int>a(n);for(int&x:a)cin>>x;ll c=0;for(int m=0;m<1<<n;m++)if(__builtin_popcount(m)==k){int v=0;for(int i=0;i<n;i++)if(m>>i&1)v|=a[i];c+=v>=l&&v<=r&&v%3==0;}cout<<c%1000000007;}
'''
R['voi21bonus'] = H + r'''
int n,m,tr[1000005][26],T=1,p[300005];ll nd[1000005],be[100005],ag[100005];vector<int>g[100005],o[100005];char buf[1000005];
int main(){scanf("%d%d",&n,&m);vector<string>s(n);for(int i=0;i<n;i++)scanf("%s%d",buf,p+i),s[i]=buf;for(int i=0,x,y;i<m;i++){scanf("%d%d",&x,&y);g[x].push_back(y);if(x!=y)g[y].push_back(x);}
for(int x=1;x<=100000;x++){sort(g[x].begin(),g[x].end());g[x].erase(unique(g[x].begin(),g[x].end()),g[x].end());}
for(int x=1;x<=100000;x++)for(int y:g[x])if(make_pair(g[y].size(),y)>=make_pair(g[x].size(),x))o[x].push_back(y);
ll r=0;for(int i=n-1;i>=0;i--){int u=0;ll b=0;for(char c:s[i]){b=max(b,nd[u]);int&t=tr[u][c-'A'];if(!t)t=T++;u=t;}int x=p[i];b=max(b,ag[x]);for(int y:o[x])b=max(b,be[y]);b+=x;r=max(r,b);nd[u]=max(nd[u],b);if(b>be[x]){be[x]=b;for(int y:o[x])ag[y]=max(ag[y],b);}}printf("%lld\n",r);}
'''
B['voi21bonus'] = H + r'''
int main(){int n,m;cin>>n>>m;vector<string>s(n);vector<ll>p(n),d(n);for(int i=0;i<n;i++)cin>>s[i]>>p[i];set<pair<ll,ll>>q;while(m--){ll a,b;cin>>a>>b;q.insert({a,b});q.insert({b,a});}ll r=0;for(int i=0;i<n;i++){d[i]=p[i];for(int j=0;j<i;j++)if((s[j].size()>s[i].size()&&s[j].substr(0,s[i].size())==s[i])||q.count({p[i],p[j]}))d[i]=max(d[i],d[j]+p[i]);r=max(r,d[i]);}cout<<r;}
'''
R['voi21rmat'] = H + r'''
int go(vector<ll>b){int n=b.size();vector<vector<int>>x(n);vector<int>d(n+1);/* x[i][k]: end of the run from i that merges into b[i]*2^k */
for(int i=n-1;i>=0;i--){if(!b[i]){int j=i+1;if(j<n&&!b[j])j=x[j][0];x[i]={j};d[i]=1+d[j];continue;}
x[i].push_back(i+1);d[i]=1+d[i+1];ll v=b[i];for(;;v*=2){int j=x[i].back();if(j>=n||!b[j]||v%b[j]||v/b[j]<1)break;ll q=v/b[j];if(q&(q-1))break;int l=__builtin_ctzll(q);if(l>=(int)x[j].size())break;x[i].push_back(x[j][l]);d[i]=min(d[i],1+d[x[j][l]]);}x[i].shrink_to_fit();}return d[0];}
int main(){int m,n;scanf("%d%d",&m,&n);vector<ll>r(m),c(n);for(int i=0;i<m;i++)for(int j=0,x;j<n;j++)scanf("%d",&x),r[i]+=x,c[j]+=x;printf("%lld\n",(ll)go(r)*go(c));}
'''
B['voi21rmat'] = H + r'''
typedef vector<vector<int>>V;set<V>s;size_t b=1e9;void go(const V&a){if(!s.insert(a).second)return;int m=a.size(),n=a[0].size();b=min(b,(size_t)m*n);
for(int i=0;i+1<m;i++){int x=0;for(int j=0;j<n;j++)x+=a[i][j]-a[i+1][j];if(!x){V c=a;for(int j=0;j<n;j++)c[i][j]+=c[i+1][j];c.erase(c.begin()+i+1);go(c);}}
for(int j=0;j+1<n;j++){int x=0;for(int i=0;i<m;i++)x+=a[i][j]-a[i][j+1];if(!x){V c=a;for(auto&r:c)r[j]+=r[j+1],r.erase(r.begin()+j+1);go(c);}}}
int main(){int m,n;cin>>m>>n;V a(m,vector<int>(n));for(auto&r:a)for(int&x:r)cin>>x;go(a);cout<<b;}
'''
R['voi21team'] = H + r'''
const ll INF=1e18;const int K=17;int n,up[K][100005];ll mn[K][100005],w[100005];int root_[100005],dep[100005],id[100005],len[100005],comp[100005],st[100005];ll cb[100005];
ll climb(int v,int s){ll r=INF;for(int k=0;s;k++,s/=2)if(s&1)r=min(r,mn[k][v]),v=up[k][v];return r;}
int jump(int v,int s){for(int k=0;s;k++,s/=2)if(s&1)v=up[k][v];return v;}
int main(){scanf("%d",&n);for(int i=1;i<=n;i++)scanf("%d%lld",&up[0][i],&w[i]),mn[0][i]=w[i];for(int k=1;k<K;k++)for(int i=1;i<=n;i++)up[k][i]=up[k-1][up[k-1][i]],mn[k][i]=min(mn[k-1][i],mn[k-1][up[k-1][i]]);
vector<int>o;ll base=0;for(int i=1;i<=n;i++)if(!st[i]){int v=i;vector<int>p;while(!st[v])st[v]=1,p.push_back(v),v=up[0][v];
if(st[v]==1){int c=v,l=0;ll m=INF;do{root_[c]=c;id[c]=l++;comp[c]=v;m=min(m,w[c]);st[c]=2;c=up[0][c];}while(c!=v);len[v]=l;cb[v]=l%2?m:0;base+=cb[v];}
for(int j=p.size()-1;j>=0;j--)if(st[p[j]]==1){int x=p[j],y=up[0][x];root_[x]=root_[y];dep[x]=dep[y]+1;comp[x]=comp[y];st[x]=2;}}
printf("%lld\n",base);int q;scanf("%d",&q);while(q--){int u,v;ll t;scanf("%d%d%lld",&u,&v,&t);if(comp[u]!=comp[v]){printf("%lld\n",base);continue;}
int C=comp[u],L=len[C],T,a1;ll mt,m1,m2;if(root_[u]==root_[v]){if(dep[u]<dep[v])swap(u,v);int e=dep[u]-dep[v];mt=climb(u,e);int x=jump(u,e),y=v,f=0;for(int k=K-1;k>=0;k--)if((1<<k)<=dep[x]-f&&up[k][x]!=up[k][y])x=up[k][x],y=up[k][y],f+=1<<k;
int h=f+(x!=y);mt=min({mt,climb(v,h),climb(jump(u,e),h)});T=e+2*h;a1=0;m1=INF;m2=climb(root_[u],L);}
else{T=dep[u]+dep[v];mt=min(climb(u,dep[u]),climb(v,dep[v]));int a=root_[u],b=root_[v];a1=(id[b]-id[a]+L)%L;m1=climb(a,a1);m2=climb(b,L-a1);}
ll best=t+cb[C];for(int y=0;y<2;y++){int z=(L+y)%2,x=(T+a1+1+y)%2;ll c=(y?m1:0)+(z?m2:0)+(x?mt:0);best=min(best,c);}printf("%lld\n",base-cb[C]+best);}}
'''
B['voi21team'] = H + r'''
int main(){int n;cin>>n;vector<ll>p(n),w(n);for(int i=0;i<n;i++)cin>>p[i]>>w[i],p[i]--;int m;cin>>m;for(int q=0;q<=m;q++){ll u=0,v=0,t=0;if(q)cin>>u>>v>>t,u--,v--;ll b=1e18;for(int s=0;s<1<<n;s++){ll c=0;for(int i=0;i<n;i++)if((s>>i&1)==(s>>p[i]&1))c+=w[i];if(q&&(s>>u&1)==(s>>v&1))c+=t;b=min(b,c);}cout<<b<<"\n";}}
'''
# ---- VOI 2020 ----
R['voi20bonus'] = H + r'''
ll f[302][302][151];int main(){int n,k;scanf("%d%d",&n,&k);vector<ll>a(n+2);for(int i=1;i<=n;i++)scanf("%lld",&a[i]);auto D=[&](int x,int y){return llabs(a[x]-a[y]);};
for(int l=n;l;l--)for(int r=l+1;r<=n;r++)for(int j=1;j<=k&&2*j<=r-l+1;j++){ll b=-1;if(2*j<=r-l)b=max(f[l+1][r][j],f[l][r-1][j]);
b=max(b,D(l,r)+f[l+1][r-1][j-1]);b=max(b,D(l,l+1)+(r-l>1?f[l+2][r][j-1]:0));b=max(b,D(r-1,r)+(r-l>1?f[l][r-2][j-1]:0));f[l][r][j]=b;}printf("%lld\n",f[1][n][k]);}
'''
B['voi20bonus'] = H + r'''
ll go(deque<ll>q,int k){if(!k)return 0;if((int)q.size()<2*k)return -1e18;ll r=-1e18;auto a=q;a.pop_front();r=max(r,go(a,k));auto b=q;b.pop_back();r=max(r,go(b,k));auto c=a;ll x=llabs(q.front()-a.front());c.pop_front();r=max(r,x+go(c,k-1));c=a;x=llabs(q.front()-q.back());c.pop_back();r=max(r,x+go(c,k-1));c=b;x=llabs(q.back()-b.back());c.pop_back();r=max(r,x+go(c,k-1));return r;}
int main(){int n,k;cin>>n>>k;deque<ll>q(n);for(ll&x:q)cin>>x;cout<<go(q,k);}
'''
R['voi20bus'] = H + r'''
const int N=100005;int c[N][2],f[N],rv[N],w[N],mx[N];/* link-cut tree; mx = node with the largest w */
bool nr(int x){return c[f[x]][0]==x||c[f[x]][1]==x;}void pu(int x){mx[x]=x;for(int i=0;i<2;i++)if(w[mx[c[x][i]]]>w[mx[x]])mx[x]=mx[c[x][i]];}
void pd(int x){if(rv[x]){swap(c[x][0],c[x][1]);rv[c[x][0]]^=1;rv[c[x][1]]^=1;rv[x]=0;}}void ro(int x){int y=f[x],z=f[y],k=c[y][1]==x;if(nr(y))c[z][c[z][1]==y]=x;f[x]=z;int t=c[x][!k];c[y][k]=t;if(t)f[t]=y;c[x][!k]=y;f[y]=x;pu(y);pu(x);}
int sk[N];void sp(int x){int t=0,y=x;sk[t++]=y;while(nr(y))sk[t++]=y=f[y];while(t)pd(sk[--t]);while(nr(x)){y=f[x];if(nr(y))ro((c[y][1]==x)==(c[f[y]][1]==y)?y:x);ro(x);}}
void ac(int x){for(int y=0;x;y=x,x=f[x])sp(x),c[x][1]=y,pu(x);}void mk(int x){ac(x);sp(x);rv[x]^=1;}int fr(int x){ac(x);sp(x);while(pd(x),c[x][0])x=c[x][0];sp(x);return x;}
void link(int x,int y){mk(x);f[x]=y;}void cut(int x,int y){mk(x);ac(y);sp(y);c[y][0]=f[x]=0;pu(y);}int qr(int x,int y){mk(x);ac(y);sp(y);return mx[y];}
int main(){int n,m,s,t;scanf("%d%d%d%d",&n,&m,&s,&t);vector<array<int,4>>e(m);for(auto&x:e){int k,u,v,z;scanf("%d%d%d%d",&k,&u,&v,&z);x=k==1?array<int,4>{z,0,u,v}:array<int,4>{0,z,u,v};}sort(e.begin(),e.end());
w[0]=-1;for(int i=1;i<=n;i++)w[i]=-1,mx[i]=i;ll r=4e18;for(int i=0;i<m;i++){auto[a,b,u,v]=e[i];int x=n+1+i;w[x]=b;mx[x]=x;bool con=fr(u)==fr(v);if(con){int y=qr(u,v);if(w[y]<=b)continue;cut(y,e[y-n-1][2]);cut(y,e[y-n-1][3]);}link(x,u);link(x,v);if(fr(s)==fr(t))r=min(r,(ll)a+w[qr(s,t)]);}printf("%lld\n",r);}
'''
B['voi20bus'] = H + r'''
int main(){int n,m,s,t;cin>>n>>m>>s>>t;vector<array<int,4>>e(m);set<int>A={0},C={0};for(auto&x:e){for(int&y:x)cin>>y;(x[0]==1?A:C).insert(x[3]);}ll r=4e18;for(ll a:A)for(ll b:C){vector<int>z(n+1);z[s]=1;for(int k=0;k<n;k++)for(auto&x:e)if(x[3]<=(x[0]==1?a:b)&&(z[x[1]]||z[x[2]]))z[x[1]]=z[x[2]]=1;if(z[t])r=min(r,a+b);}cout<<r;}
'''
R['voi20stars'] = H + r'''
struct E{int x,a,b,s;};vector<int>Y;vector<int>mn,ad;vector<ll>ln;/* ln = length where the minimum is reached */
void bd(int o,int l,int r){ln[o]=Y[r]-Y[l];if(r-l>1){int m=(l+r)/2;bd(2*o,l,m);bd(2*o+1,m,r);}}
void up(int o,int l,int r,int a,int b,int v){if(a<=l&&r<=b){mn[o]+=v;ad[o]+=v;return;}int m=(l+r)/2;if(a<m)up(2*o,l,m,a,b,v);if(b>m)up(2*o+1,m,r,a,b,v);mn[o]=min(mn[2*o],mn[2*o+1])+ad[o];ln[o]=(mn[2*o]+ad[o]==mn[o]?ln[2*o]:0)+(mn[2*o+1]+ad[o]==mn[o]?ln[2*o+1]:0);}
int main(){int n,d;scanf("%d%d",&n,&d);vector<E>e;while(n--){int g,r;scanf("%d%d",&g,&r);vector<pair<int,int>>p(g);for(auto&q:p)scanf("%d%d",&q.first,&q.second);int t=(ll)(d%4)*(r/90)%4;auto o=p[0];for(auto&q:p)for(int k=0;k<t;k++){int x=q.first-o.first,y=q.second-o.second;q={o.first+y,o.second-x};}
vector<int>i(g),v(g),h(g);iota(i.begin(),i.end(),0);sort(i.begin(),i.end(),[&](int a,int b){return p[a]<p[b];});for(int k=0;k<g;k+=2)v[i[k]]=i[k+1],v[i[k+1]]=i[k];
sort(i.begin(),i.end(),[&](int a,int b){return make_pair(p[a].second,p[a].first)<make_pair(p[b].second,p[b].first);});for(int k=0;k<g;k+=2)h[i[k]]=i[k+1],h[i[k+1]]=i[k];
ll S=0;vector<E>z;int c=0;do{int q=v[c];S+=(ll)p[c].first*(p[q].second-p[c].second);z.push_back({p[c].first,min(p[c].second,p[q].second),max(p[c].second,p[q].second),p[q].second<p[c].second?1:-1});c=h[q];}while(c);/* S>0: counter-clockwise, going down on the left side */
for(auto&q:z){if(S<0)q.s=-q.s;e.push_back(q);Y.push_back(q.a);Y.push_back(q.b);}}
sort(Y.begin(),Y.end());Y.erase(unique(Y.begin(),Y.end()),Y.end());int m=Y.size()-1;mn.assign(4*m+4,0);ad=mn;ln.assign(4*m+4,0);bd(1,0,m);sort(e.begin(),e.end(),[](const E&a,const E&b){return a.x<b.x;});ll r=0;
for(size_t i=0;i<e.size();i++){if(i)r+=(ll)(e[i].x-e[i-1].x)*(Y[m]-Y[0]-(mn[1]?0:ln[1]));up(1,0,m,lower_bound(Y.begin(),Y.end(),e[i].a)-Y.begin(),lower_bound(Y.begin(),Y.end(),e[i].b)-Y.begin(),e[i].s);}printf("%lld\n",r);}
'''
B['voi20stars'] = H + r'''
int main(){int n,d;cin>>n>>d;set<pair<int,int>>c;while(n--){int g,r;cin>>g>>r;vector<pair<int,int>>p(g);for(auto&q:p)cin>>q.first>>q.second;for(int t=0;t<d;t++)for(int k=0;k<r;k+=90)for(int i=1;i<g;i++){int x=p[i].first-p[0].first,y=p[i].second-p[0].second;p[i]={p[0].first+y,p[0].second-x};}
map<int,vector<int>>v;for(auto q:p)v[q.first].push_back(q.second);for(auto&q:v)sort(q.second.begin(),q.second.end());for(int y=-80;y<80;y++){int in=0;for(int x=-80;x<80;x++){if(v.count(x)){auto&z=v[x];for(size_t i=0;i<z.size();i+=2)in^=z[i]<=y&&y<z[i+1];}if(in)c.insert({x,y});}}}cout<<c.size();}
'''
R['voi20light'] = H + r'''
int main(){int m,n,k;scanf("%d%d%d",&m,&n,&k);vector<int>a(m*n),q(m*n,-1);for(int&x:a)scanf("%d",&x);vector<array<int,2>>s(k);for(int i=0,r,c;i<k;i++)scanf("%d%d%d%d",&r,&c,&s[i][0],&s[i][1]),q[(r-1)*n+c-1]=i;ll b=-1;
for(int t=1;t<3;t++){vector<vector<int>>d(m+2,vector<int>(n+2));ll r=0;bool ok=1;for(int i=0;i<m&&ok;i++)for(int j=0;j<n&&ok;j++){/* d becomes the 2D prefix sum as we go */if(i)d[i][j]+=d[i-1][j];if(j)d[i][j]+=d[i][j-1];if(i&&j)d[i][j]-=d[i-1][j-1];d[i][j]=(d[i][j]%3+3)%3;
int z=((t-a[i*n+j]-d[i][j])%3+3)%3;if(!z)continue;int u=q[i*n+j];if(u<0){ok=0;break;}r+=z;int x=s[u][0],y=s[u][1];d[i][j]=(d[i][j]+z)%3;d[x][j]-=z;d[i][y]-=z;d[x][y]+=z;}if(ok&&(b<0||r<b))b=r;}printf("%lld\n",b);}
'''
B['voi20light'] = H + r'''
int main(){int m,n,k;cin>>m>>n>>k;vector<int>a(m*n);for(int&x:a)cin>>x;vector<array<int,4>>s(k);int p=1;for(auto&x:s){for(int&y:x)cin>>y;p*=3;}int b=99;for(int q=0;q<p;q++){auto c=a;int z=q,t=0;for(auto&x:s){int g=z%3;z/=3;t+=g;for(int i=x[0]-1;i<x[2];i++)for(int j=x[1]-1;j<x[3];j++)c[i*n+j]=(c[i*n+j]+g)%3;}bool ok=c[0];for(int x:c)ok&=x==c[0];if(ok)b=min(b,t);}cout<<(b==99?-1:b);}
'''
R['voi20build'] = H + r'''
int n;struct T{int c,l,h,i;};vector<pair<int,int>>e;void go(vector<T>a,vector<T>b){auto f=[](const T&x,const T&y){return tie(x.c,x.l)<tie(y.c,y.l);};sort(a.begin(),a.end(),f);sort(b.begin(),b.end(),f);size_t j=0;for(auto&x:a){while(j<b.size()&&(b[j].c<x.c||(b[j].c==x.c&&b[j].h<x.l)))j++;for(size_t k=j;k<b.size()&&b[k].c==x.c&&b[k].l<=x.h;k++)e.push_back({min(x.i,b[k].i),max(x.i,b[k].i)});}}
int main(){scanf("%d",&n);vector<T>l,r,u,d;for(int i=0,x,y,p,q;i<n;i++){scanf("%d%d%d%d",&x,&y,&p,&q);l.push_back({x,q,y,i});r.push_back({p,q,y,i});u.push_back({y,x,p,i});d.push_back({q,x,p,i});}go(r,l);go(u,d);sort(e.begin(),e.end());e.erase(unique(e.begin(),e.end()),e.end());
vector<vector<pair<int,int>>>g(n);for(size_t i=0;i<e.size();i++)g[e[i].first].push_back({e[i].second,(int)i}),g[e[i].second].push_back({e[i].first,(int)i});
vector<int>in(n,-1),lo(n),sz(n,1),pe(n,-1),it(n);int t=0,b=-1;for(int s=0;s<n;s++)if(in[s]<0){vector<int>k={s},br;in[s]=lo[s]=t++;while(k.size()){int v=k.back();if(it[v]<(int)g[v].size()){auto[x,i]=g[v][it[v]++];if(i==pe[v])continue;if(in[x]<0)in[x]=lo[x]=t++,pe[x]=i,k.push_back(x);else lo[v]=min(lo[v],in[x]);}
else{k.pop_back();if(k.size()){int p=k.back();lo[p]=min(lo[p],lo[v]);sz[p]+=sz[v];if(lo[v]>in[p])br.push_back(sz[v]);}}}for(int x:br){int q=abs(sz[s]-2*x);if(b<0||q<b)b=q;}}printf("%d\n",b);}
'''
B['voi20build'] = H + r'''
int main(){int n;cin>>n;vector<array<int,4>>a(n);for(auto&x:a)for(int&y:x)cin>>y;vector<vector<int>>g(n,vector<int>(n));for(int i=0;i<n;i++)for(int j=0;j<n;j++)g[i][j]=i!=j&&max(a[i][0],a[j][0])<=min(a[i][2],a[j][2])&&max(a[i][3],a[j][3])<=min(a[i][1],a[j][1]);int b=-1;
auto cnt=[&](int s,int&t){vector<int>v(n),q={s};v[s]=1;for(size_t h=0;h<q.size();h++)for(int j=0;j<n;j++)if(g[q[h]][j]&&!v[j])v[j]=1,q.push_back(j);t=v[t];return(int)q.size();};
for(int i=0;i<n;i++)for(int j=0;j<i;j++)if(g[i][j]){g[i][j]=g[j][i]=0;int x=j,y=i,p=cnt(i,x),q=cnt(j,y);if(!x&&(b<0||abs(p-q)<b))b=abs(p-q);g[i][j]=g[j][i]=1;}cout<<b;}
'''
R['voi20quake'] = H + r'''
int n;ll c,p[3005],su[3005];vector<pair<int,ll>>g[3005];int pa[3005],sz[3005];ll pw[3005];vector<ll>f[3005];vector<vector<short>>ch[3005];int ex[3005];
int main(){scanf("%d%lld",&n,&c);ll S=0;for(int i=1;i<=n;i++)scanf("%lld",p+i),S+=p[i];for(int i=1,a,b,d;i<n;i++)scanf("%d%d%d",&a,&b,&d),g[a].push_back({b,d}),g[b].push_back({a,d});ll q=S/n;int r=S%n;const ll INF=9.2e18;
vector<int>o={1};for(int h=0;h<(int)o.size();h++)for(auto[v,d]:g[o[h]])if(v!=pa[o[h]])pa[v]=o[h],pw[v]=d,o.push_back(v);
for(int h=n-1;h>=0;h--){int v=o[h];f[v]={0,0};sz[v]=1;su[v]=p[v];for(auto[x,d]:g[v])if(x!=pa[v]){vector<ll>w(sz[v]+sz[x]+1,INF);vector<short>t(w.size());for(int i=0;i<=sz[v];i++)for(int j=0;j<=sz[x];j++)if(f[v][i]+f[x][j]<w[i+j])w[i+j]=f[v][i]+f[x][j],t[i+j]=j;ch[v].push_back(t);f[v]=w;sz[v]+=sz[x];su[v]+=su[x];vector<ll>().swap(f[x]);}
if(h)for(int j=0;j<=sz[v];j++)f[v][j]+=(llabs(su[v]-q*sz[v]-j)+c-1)/c*pw[v];}
printf("%lld\n",f[1][r]);ex[1]=r;for(int v:o){int k=ch[v].size(),e=ex[v];vector<int>cs;for(auto[x,d]:g[v])if(x!=pa[v])cs.push_back(x);while(k--)ex[cs[k]]=ch[v][k][e],e-=ch[v][k][e];}
vector<array<ll,3>>a;auto F=[&](int v){return su[v]-q*sz[v]-ex[v];};for(int h=n-1;h;h--)if(F(o[h])>0)a.push_back({o[h],pa[o[h]],F(o[h])});for(int h=1;h<n;h++)if(F(o[h])<0)a.push_back({pa[o[h]],o[h],-F(o[h])});
printf("%d\n",(int)a.size());for(auto&x:a)printf("%lld %lld %lld\n",x[0],x[1],x[2]);}
'''
B['voi20quake'] = H + r'''
int main(){int n;ll c;cin>>n>>c;vector<ll>p(n);ll s=0;for(ll&x:p)cin>>x,s+=x;vector<array<int,3>>e(n-1);for(auto&x:e)cin>>x[0]>>x[1]>>x[2],x[0]--,x[1]--;ll b=4e18;for(int m=0;m<1<<n;m++)if(__builtin_popcount(m)==s%n){ll t=0;for(auto&x:e){int k=1<<x[0];for(int i=0;i<n;i++)for(auto&y:e)if(&y!=&x&&((k>>y[0]&1)||(k>>y[1]&1)))k|=1<<y[0]|1<<y[1];ll f=0;for(int i=0;i<n;i++)if(k>>i&1)f+=p[i]-s/n-(m>>i&1);t+=(llabs(f)+c-1)/c*x[2];}b=min(b,t);}cout<<b;}
'''
# ---- VOI 2019 ----
R['voi19solar'] = H + r'''
int m,n;ll s[1005][1005];int main(){scanf("%d%d",&m,&n);for(int i=1;i<=m;i++)for(int j=1,x;j<=n;j++)scanf("%d",&x),s[i][j]=s[i+m][j]=s[i][j+n]=s[i+m][j+n]=x;for(int i=1;i<=2*m;i++)for(int j=1;j<=2*n;j++)s[i][j]+=s[i-1][j]+s[i][j-1]-s[i-1][j-1];
int q,a=0,b=0;scanf("%d",&q);while(q--){int p;scanf("%d",&p);if(!p){int x,y;scanf("%d%d",&x,&y);a=(a+y)%m;b=(b+x)%n;}else{int u,v,x,y;scanf("%d%d%d%d",&u,&v,&x,&y);u+=a-1;x+=a;v+=b-1;y+=b;printf("%lld\n",s[x][y]-s[u][y]-s[x][v]+s[u][v]);}}}
'''
B['voi19solar'] = H + r'''
int main(){int m,n;cin>>m>>n;vector<vector<int>>a(m,vector<int>(n));for(auto&r:a)for(int&x:r)cin>>x;int q;cin>>q;while(q--){int p;cin>>p;if(!p){int x,y;cin>>x>>y;while(x--)for(auto&r:a){int t=r[0];for(int j=0;j+1<n;j++)r[j]=r[j+1];r[n-1]=t;}while(y--){auto t=a[0];for(int i=0;i+1<m;i++)a[i]=a[i+1];a[m-1]=t;}}else{int u,v,s,t,z=0;cin>>u>>v>>s>>t;for(int i=u-1;i<s;i++)for(int j=v-1;j<t;j++)z+=a[i][j];cout<<z<<"\n";}}}
'''
R['voi19run'] = H + r'''
const ll INF=4e18;int n,m,K;vector<pair<int,int>>g[100005];vector<ll>dj(int s){vector<ll>d(n+1,INF);priority_queue<pair<ll,int>>q;q.push({0,s});d[s]=0;while(q.size()){auto[x,u]=q.top();q.pop();if(-x>d[u])continue;for(auto[v,w]:g[u])if(d[u]+w<d[v])d[v]=d[u]+w,q.push({-d[v],v});}return d;}
int main(){scanf("%d%d%d",&n,&m,&K);for(int i=0,u,v,w;i<m;i++)scanf("%d%d%d",&u,&v,&w),g[u].push_back({v,w}),g[v].push_back({u,w});vector<ll>A[10],Z[10];int a,b,e=0,easy[10],id[10];scanf("%d%d",&a,&b);A[0]=dj(a);Z[0]=dj(b);vector<ll>D(K);D[0]=A[0][b];
for(int i=1,p,x,y;i<K;i++)scanf("%d%d%d",&p,&x,&y),easy[i]=p,id[i]=p?e++:-1,A[i]=dj(x),Z[i]=dj(y),D[i]=A[i][y];
/* state: set of easy friends already met, and the one walking along now (e = nobody) */
int W=(1<<e)*(e+1);vector<int>o;for(int i=1;i<=n;i++)if(A[0][i]+Z[0][i]==D[0])o.push_back(i);sort(o.begin(),o.end(),[&](int x,int y){return A[0][x]<A[0][y];});vector<ll>f[2];vector<vector<ll>>F(n+1);F[a].assign(W,-1);F[a][e]=0;
for(int u:o){if(F[u].empty())continue;if(u==b)break;for(auto[v,w]:g[u])if(A[0][u]+w+Z[0][v]==D[0]){int on=0;bool h=0;for(int i=1;i<K;i++)if(A[i][u]+w+Z[i][v]==D[i]){if(easy[i])on|=1<<id[i];else h|=A[i][u]==A[0][u];}
if(F[v].empty())F[v].assign(W,-1);auto&P=F[u];auto&Q=F[v];for(int s=0;s<1<<e;s++)for(int c=0;c<=e;c++){ll x=P[s*(e+1)+c];if(x<0)continue;auto up=[&](int s2,int c2,ll y){ll&t=Q[s2*(e+1)+c2];t=max(t,y);};up(s,e,x+(h?w:0));if(c<e&&on>>c&1)up(s,c,x+w);for(int k=0;k<e;k++)if((on>>k&1)&&!(s>>k&1))up(s|1<<k,k,x+w);}}
vector<ll>().swap(F[u]);}
ll r=0;for(ll x:F[b])r=max(r,x);printf("%lld\n",r);}
'''
B['voi19run'] = H + r'''
int n,m,K;vector<array<int,3>>g[20];/* v, w, edge id */vector<vector<array<int,3>>>paths(int a,int b){vector<vector<array<int,3>>>r;ll best=1e18;vector<array<int,3>>c;vector<int>z(n+1);function<void(int,ll)>go=[&](int u,ll d){if(d>best)return;if(u==b){if(d<best)best=d,r.clear();r.push_back(c);return;}z[u]=1;for(auto&x:g[u])if(!z[x[0]]){c.push_back({2*x[2]+(u<x[0]),(int)d,x[1]});go(x[0],d+x[1]);c.pop_back();}z[u]=0;};go(a,0);return r;}
int main(){cin>>n>>m>>K;for(int i=0,u,v,w;i<m;i++)cin>>u>>v>>w,g[u].push_back({v,w,i}),g[v].push_back({u,w,i});int a,b;cin>>a>>b;auto P=paths(a,b);vector<vector<vector<array<int,3>>>>q;vector<int>ez;for(int i=1,p;i<K;i++)cin>>p>>a>>b,ez.push_back(p),q.push_back(paths(a,b));ll r=0;
for(auto&N:P){set<int>S={0};for(int i=0;i<K-1;i++){set<int>T;for(auto&f:q[i])for(int s=ez[i]?-60:0;s<=(ez[i]?60:0);s++){int k=0;for(size_t x=0;x<N.size();x++)for(auto&y:f)if(y[0]==N[x][0]&&y[1]+s==N[x][1])k|=1<<x;T.insert(k);}set<int>U;for(int x:S)for(int y:T)U.insert(x|y);S=U;}for(int s:S){ll t=0;for(size_t x=0;x<N.size();x++)if(s>>x&1)t+=N[x][2];r=max(r,t);}}cout<<r;}
'''
R['voi19pal'] = H + r'''
const ll M=1e9+7;string p,q;int id[14][14][14],Z;struct S{int n[4];};vector<S>st;int mv[300][4];int main(){cin>>p>>q;/* state: how many digits have count 0,1,2,3 modulo 4 */
for(int a=0;a<=10;a++)for(int b=0;a+b<=10;b++)for(int c=0;a+b+c<=10;c++)id[a][b][c]=Z++,st.push_back({{10-a-b-c,a,b,c}});auto I=[&](S s){return id[s.n[1]][s.n[2]][s.n[3]];};
for(int i=0;i<Z;i++)for(int r=0;r<4;r++){S s=st[i];mv[i][r]=-1;if(s.n[r]){s.n[r]--;s.n[(r+1)%4]++;mv[i][r]=I(s);}}
int L=q.size();vector<vector<int>>f(L+1,vector<int>(Z));for(int i=0;i<Z;i++){auto&s=st[i].n;f[0][i]=s[1]+s[2]+s[3]==0||s[1]+s[2]+s[3]==1||(s[1]==1&&s[2]==1&&!s[3]);}
for(int l=1;l<=L;l++)for(int i=0;i<Z;i++){ll x=0;for(int r=0;r<4;r++)if(mv[i][r]>=0)x+=(ll)st[i].n[r]*f[l-1][mv[i][r]];f[l][i]=x%M;}
auto G=[&](const string&s,bool eq){int k=s.size();ll r=0;int z=I({{10,0,0,0}});int one=mv[z][0];for(int l=1;l<k;l++)r+=9LL*f[l-1][one]%M;int c[10]={},cur=z;for(int i=0;i<k;i++){for(int d=i?0:1;d<s[i]-'0';d++)r+=f[k-1-i][mv[cur][c[d]]];int d=s[i]-'0';cur=mv[cur][c[d]];c[d]=(c[d]+1)%4;r%=M;}if(eq)r+=f[0][cur];return r%M;};
printf("%lld\n",(G(q,1)-G(p,0)+M)%M);}
'''
B['voi19pal'] = H + r'''
bool pal(const string&s){return equal(s.begin(),s.end(),s.rbegin());}int main(){ll p,q;cin>>p>>q;map<string,bool>m;ll r=0;for(ll x=p;x<=q;x++){string s=to_string(x);sort(s.begin(),s.end());auto it=m.find(s);if(it==m.end()){string t=s;bool ok=0;int k=t.size();do{if(pal(t)&&pal(t.substr(0,k/2))&&pal(t.substr(k-k/2)))ok=1;}while(!ok&&next_permutation(t.begin(),t.end()));it=m.insert({s,ok}).first;}r+=it->second;}cout<<r;}
'''
R['voi19zip'] = H + r'''
int main(){int m,a,b,r;cin>>m>>a>>b>>r;string s;cin>>s;vector<int>x(a),y(b);iota(y.begin(),y.end(),0);iota(x.begin(),x.end(),b);while((int)y.size()<m){auto z=y;z.insert(z.end(),x.begin(),x.end());x=y;y=z;}int n=a+b;vector<array<int,26>>c(n);for(auto&q:c)q.fill(0);for(int i=0;i<m;i++)if(i>=n)c[y[i]][s[i]-'A']++;
vector<int>g;int e=m-n;for(int i=0;i<n;i++){int k=c[i][s[i]-'A'];e-=k;g.push_back(*max_element(c[i].begin(),c[i].end())-k);}sort(g.rbegin(),g.rend());for(int i=0;i<r;i++)e-=g[i];cout<<e<<"\n";}
'''
B['voi19zip'] = H + r'''
int m,a,b,r,best=1e9;string s;void go(int i,int k){if(i==a+b){string u=s.substr(b,a),v=s.substr(0,b);while((int)v.size()<m){string t=v+u;u=v;v=t;}int e=0;for(int j=0;j<m;j++)e+=v[j]!=s[j];best=min(best,e);return;}go(i+1,k);if(k){char c=s[i];for(char d='A';d<='D';d++)if(d!=c)s[i]=d,go(i+1,k-1);s[i]=c;}}
int main(){cin>>m>>a>>b>>r>>s;go(0,r);cout<<best;}
'''
R['voi19robot'] = H + r'''
/* code of a crossing row: 0 nothing, 1/2 path from S (0/1 star), 3/4 path from T, 5/6 both rows of one path piece (0/1 star) */
int n;string s[3];struct Tr{int to,g;};vector<Tr>memo[343][125];bool done_[343][125];const string AB="ST.#*";
void calc(int st,int col){int L[3]={st%7,st/7%7,st/49},t[3]={col%5,col/5%5,col/25};map<int,int>best;for(int e=0;e<32;e++){int R[3]={e&1,e>>1&1,e>>2&1},V[2]={e>>3&1,e>>4&1};int p[3]={0,1,2};auto f=[&](int x){while(p[x]!=x)x=p[x];return x;};bool ok=1;int dg[3];
for(int i=0;i<3;i++){dg[i]=(L[i]>0)+R[i]+(i?V[i-1]:0)+(i<2?V[i]:0);if(t[i]<2)ok&=dg[i]<=1;else if(t[i]==3)ok&=!dg[i];else ok&=dg[i]==0||dg[i]==2;}if(!ok)continue;auto un=[&](int a,int b){a=f(a);b=f(b);if(a==b)ok=0;p[a]=b;};
int c=0,pr[2],ps=0;for(int i=0;i<3;i++)if(L[i]>4)pr[c++]=i,ps=L[i]==6;if(c==2)un(pr[0],pr[1]);for(int i=0;i<2;i++)if(V[i])un(i,i+1);if(!ok)continue;int S[3]={},T[3]={},W[3]={},O[3]={};
for(int i=0;i<3;i++)if(dg[i]){int r=f(i);S[r]+=(t[i]==0)+(L[i]==1||L[i]==2);T[r]+=(t[i]==1)+(L[i]==3||L[i]==4);W[r]+=(t[i]==4)+(L[i]==2||L[i]==4);O[r]+=R[i];}if(c==2)W[f(pr[0])]+=ps;
int g=0,to=0,mul=1;for(int r=0;r<3;r++){if(S[r]>1||T[r]>1||W[r]>1)ok=0;if(S[r]&&T[r])g++;}if(!ok)continue;for(int i=0;i<3;i++,mul*=7)if(R[i]){int r=f(i);to+=mul*((O[r]==2?5:S[r]?1:3)+W[r]);}auto it=best.find(to);if(it==best.end()||it->second<g)best[to]=g;}
for(auto&x:best)memo[st][col].push_back({x.first,x.second});done_[st][col]=1;}
int main(){cin>>n>>s[0]>>s[1]>>s[2];vector<int>d(343,-1e9);d[0]=0;for(int j=0;j<n;j++){int c=AB.find(s[0][j])+5*AB.find(s[1][j])+25*AB.find(s[2][j]);vector<int>e(343,-1e9);for(int x=0;x<343;x++)if(d[x]>=0){if(!done_[x][c])calc(x,c);for(auto&t:memo[x][c])e[t.to]=max(e[t.to],d[x]+t.g);}d=e;}printf("%d\n",d[0]);}
'''
B['voi19robot'] = H + r'''
int n,best;string s[3];bool z[3][20];void next_(int k,int g);void walk(int i,int j,int w,int k,int g){static const int dx[]={0,0,1,-1},dy[]={1,-1,0,0};for(int d=0;d<4;d++){int a=i+dx[d],b=j+dy[d];if(a<0||b<0||a>2||b>=n||z[a][b])continue;char c=s[a][b];if(c=='#'||c=='S')continue;z[a][b]=1;if(c=='T')next_(k+1,g+1);else if(w+(c=='*')<2)walk(a,b,w+(c=='*'),k,g);z[a][b]=0;}}
void next_(int k,int g){best=max(best,g);while(k<3*n&&s[k%3][k/3]!='S')k++;if(k>=3*n)return;next_(k+1,g);z[k%3][k/3]=1;walk(k%3,k/3,0,k,g);z[k%3][k/3]=0;}
int main(){cin>>n>>s[0]>>s[1]>>s[2];next_(0,0);cout<<best;}
'''
R['voi19fill'] = H + r'''
typedef long double D;typedef complex<D>P;D ab(P a){return hypotl(a.real(),a.imag());}const D h=sqrtl(3)/2;
P apex(P a,P b,int s){return a+(b-a)*P(0.5L,s?h:-h);}
P second_(P e,P a,P b,P t){/* e on the circle around a,b,e: other intersection with line e-t */P c=(a+b+e)/(D)3,d=t-e;D n=norm(d);if(n==0)return a;P w=c-e;D k=2*(w.real()*d.real()+w.imag()*d.imag())/n;return e+d*k;}
int main(){int n;scanf("%d",&n);vector<array<ll,2>>p(n);for(auto&x:p)scanf("%lld%lld",&x[0],&x[1]);P q[4];q[0]=P(p[0][0],p[0][1]);q[1]=P(p[1][0],p[1][1]);for(int i=2;i<4;i++){ll x,y;scanf("%lld%lld",&x,&y);q[i]=P(x,y);}
vector<int>o(n);iota(o.begin(),o.end(),0);int m=0;for(int i=0;i<n;i++)if(p[i]<p[m])m=i;swap(o[0],o[m]);sort(o.begin()+1,o.end(),[&](int a,int b){return (p[a][0]-p[m][0])*(p[b][1]-p[m][1])-(p[a][1]-p[m][1])*(p[b][0]-p[m][0])>0;});
D tot=0,mx=0;for(int i=0;i<n;i++){int a=o[i],b=o[(i+1)%n];if(a+b==1)continue;D l=hypotl(p[a][0]-p[b][0],p[a][1]-p[b][1]);tot+=l;mx=max(mx,l);}
D best=1e30;/* spanning trees */for(int c=0;c<256;c++){D t=0;int f[4]={0,1,2,3};auto g=[&](int x){while(f[x]!=x)x=f[x];return x;};int k=0,z=0;for(int i=0;i<4;i++)for(int j=0;j<i;j++,z++)if(c>>z&1){int a=g(i),b=g(j);if(a!=b)f[a]=b,k++;t+=ab(q[i]-q[j]);}if(k==3)best=min(best,t);}
for(int i=0;i<4;i++){/* three terminals and one extra wire */int u[3],k=0;for(int j=0;j<4;j++)if(j!=i)u[k++]=j;D ad=1e30;for(int j:u)ad=min(ad,ab(q[i]-q[j]));for(int s=0;s<2;s++){P e=apex(q[u[0]],q[u[1]],s),x=second_(e,q[u[0]],q[u[1]],q[u[2]]);best=min(best,ab(x-q[u[0]])+ab(x-q[u[1]])+ab(x-q[u[2]])+ad);}}
for(int i=1;i<4;i++){/* two branching points */int j=i==1?2:1,k=6-i-j;for(int s=0;s<4;s++){P e=apex(q[0],q[i],s&1),g=apex(q[j],q[k],s>>1),x=second_(e,q[0],q[i],g),y=second_(g,q[j],q[k],e);best=min(best,ab(x-q[0])+ab(x-q[i])+ab(x-y)+ab(y-q[j])+ab(y-q[k]));}}
printf("%.2Lf\n",tot-mx+best);}
'''
B['voi19fill'] = H + r'''
typedef double D;typedef complex<D>P;int main(){int n;cin>>n;vector<P>p(n);for(auto&x:p){D a,b;cin>>a>>b;x=P(a,b);}P q[4]={p[0],p[1]};for(int i=2;i<4;i++){D a,b;cin>>a>>b;q[i]=P(a,b);}
D t=0,m=0;for(int i=0;i<n;i++)for(int j=0;j<i;j++)if(i+j!=1){int l=0,r=0;for(int k=0;k<n;k++){D c=imag(conj(p[j]-p[i])*(p[k]-p[i]));l+=c>1e-9;r+=c<-1e-9;}if(!l||!r)t+=abs(p[i]-p[j]),m=max(m,abs(p[i]-p[j]));}
D best=1e18;for(int i=1;i<4;i++){int j=i==1?2:1,k=6-i-j;P x=(q[0]+q[i])/2.0+P(.01,.02),y=(q[j]+q[k])/2.0-P(.013,.017);D eps=1e-2;for(int it=0;it<30000;it++){if(it%3000==2999)eps=max(eps/8,1e-9);auto w=[&](P a,P b){return 1/sqrt(norm(a-b)+eps*eps);};D a=w(x,q[0]),b=w(x,q[i]),c=w(x,y);x=(a*q[0]+b*q[i]+c*y)/(a+b+c);a=w(y,q[j]),b=w(y,q[k]),c=w(x,y);y=(a*q[j]+b*q[k]+c*x)/(a+b+c);}
best=min(best,abs(x-q[0])+abs(x-q[i])+abs(x-y)+abs(y-q[j])+abs(y-q[k]));}printf("%.2f",t-m+best);}
'''
