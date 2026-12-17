import type { Lecture } from './types';

/** AI lectures (VOAI/IOAI syllabus), compiled from the sources listed at the end of each lecture. */
export const AI_LECTURES: Lecture[] = [
  {
    "id": "ai-intro-roadmap",
    "subject": "ai",
    "group": "foundations",
    "level": 1,
    "title": {
      "vi": "AI là gì? Lộ trình học AI cho học sinh",
      "en": "What is AI? A roadmap for students"
    },
    "summary": {
      "vi": "Phân biệt AI, học máy, học sâu; các dạng bài trong kỳ thi VOAI/IOAI và lộ trình 6 chặng.",
      "en": "AI vs machine learning vs deep learning, VOAI/IOAI task types and a 6-stage roadmap."
    },
    "body": "## AI, học máy và học sâu\n- **Trí tuệ nhân tạo (AI):** mọi hệ thống làm được việc \"cần trí thông minh\": chơi cờ, nhận dạng ảnh, trả lời câu hỏi.\n- **Học máy (Machine Learning):** thay vì viết luật bằng tay, ta cho máy **học từ dữ liệu**. Ví dụ: đưa 10 000 email đã gắn nhãn \"spam / không spam\" để máy tự tìm quy luật.\n- **Học sâu (Deep Learning):** học máy dùng **mạng nơ-ron nhiều lớp**, mạnh với ảnh, âm thanh, văn bản.\n\n> **Ba kiểu học.** Có giám sát (có nhãn: phân loại, hồi quy), không giám sát (không nhãn: phân cụm, giảm chiều), học tăng cường (học qua phần thưởng, như AlphaGo).\n\n## Kỳ thi AI cho học sinh\n- **IOAI** (Olympic Trí tuệ nhân tạo quốc tế) có hai phần: **lý thuyết–thực hành** trên Python/Jupyter (huấn luyện mô hình trên dữ liệu cho sẵn, chấm bằng độ đo như accuracy, F1) và phần làm việc nhóm.\n- **VOAI** là kỳ thi trong nước để chọn đội tuyển; đề thường cho một tập dữ liệu và yêu cầu đạt điểm cao nhất trên tập kiểm tra ẩn, giống cuộc thi Kaggle.\n- Kỹ năng cần: Python, NumPy/Pandas, scikit-learn, PyTorch; hiểu đánh giá mô hình; đọc và dùng lại mô hình đã huấn luyện sẵn (pre-trained).\n\n## Lộ trình 6 chặng\n| Chặng | Nội dung | Thời gian gợi ý |\n|---|---|---|\n| 1 | Python, NumPy, Pandas, vẽ biểu đồ | 3–4 tuần |\n| 2 | Toán cho AI: đại số tuyến tính, đạo hàm, xác suất | 3–4 tuần |\n| 3 | Học máy cổ điển với scikit-learn | 6 tuần |\n| 4 | Mạng nơ-ron, PyTorch | 6 tuần |\n| 5 | Thị giác máy tính, xử lý ngôn ngữ, âm thanh | 8 tuần |\n| 6 | Luyện đề, thi Kaggle, làm dự án | liên tục |\n\n> **Mẹo.** Học AI hiệu quả nhất là **làm**: mỗi bài giảng ở đây có đoạn code chạy được trên Google Colab (miễn phí, có GPU).\n\n## Nguồn tham khảo\n- [IOAI: giới thiệu kỳ thi](https://ioai-official.org/about/)\n- [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-python-numpy",
    "subject": "ai",
    "group": "foundations",
    "level": 1,
    "title": {
      "vi": "Python & NumPy cho AI",
      "en": "Python & NumPy for AI"
    },
    "summary": {
      "vi": "Mảng NumPy, broadcasting, vector hoá thay vòng lặp: kỹ năng nền cho mọi bài AI.",
      "en": "NumPy arrays, broadcasting and vectorisation: the base skill for all AI work."
    },
    "body": "## Vì sao NumPy?\nDữ liệu AI là các **mảng số** lớn (ảnh 224×224×3, bảng 1 triệu dòng). NumPy lưu mảng liên tục trong bộ nhớ và tính bằng C, nhanh hơn vòng `for` của Python 50–100 lần.\n\n```python\nimport numpy as np\na = np.array([[1, 2, 3], [4, 5, 6]])   # shape (2, 3)\nprint(a.shape, a.dtype)                 # (2, 3) int64\nprint(a.mean(axis=0))                   # trung bình theo cột: [2.5 3.5 4.5]\nprint(a @ a.T)                          # nhân ma trận (2x3)(3x2) = 2x2\nb = a[a > 2]                            # lọc theo điều kiện: [3 4 5 6]\n```\n\n## Broadcasting\nHai mảng khác kích thước vẫn cộng được nếu từng chiều **bằng nhau hoặc bằng 1**:\n```python\nX = np.random.rand(1000, 5)       # 1000 mẫu, 5 đặc trưng\nmu, sd = X.mean(0), X.std(0)      # shape (5,)\nXn = (X - mu) / sd                # chuẩn hoá: (1000,5) - (5,) → tự \"kéo dãn\"\n```\n\n## Vector hoá\n> **Quy tắc vàng.** Nếu thấy vòng `for` duyệt qua từng phần tử mảng, hãy tìm phép toán NumPy tương ứng.\n\n```python\n# Khoảng cách từ mọi điểm X (n,d) tới mọi tâm C (k,d) → (n,k), không vòng lặp\nD = ((X[:, None, :] - C[None, :, :]) ** 2).sum(-1)\nnearest = D.argmin(1)\n```\n\n## Nguồn tham khảo\n- [Kaggle Learn: Python, Pandas](https://www.kaggle.com/learn)\n- [NumPy: absolute beginners](https://numpy.org/doc/stable/user/absolute_beginners.html)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-pandas-viz",
    "subject": "ai",
    "group": "foundations",
    "level": 1,
    "title": {
      "vi": "Pandas và trực quan hoá dữ liệu",
      "en": "Pandas and data visualisation"
    },
    "summary": {
      "vi": "Đọc CSV, làm sạch dữ liệu thiếu, nhóm–tổng hợp, vẽ biểu đồ để hiểu dữ liệu trước khi huấn luyện.",
      "en": "Read CSVs, clean missing values, group-by and plot to understand data before training."
    },
    "body": "## Quy trình khám phá dữ liệu (EDA)\n1. Đọc dữ liệu, xem vài dòng đầu và kiểu cột.\n2. Đếm giá trị thiếu, giá trị lạ.\n3. Xem phân phối từng cột, tương quan giữa các cột với nhãn.\n\n```python\nimport pandas as pd\ndf = pd.read_csv('train.csv')\ndf.head(); df.info(); df.describe()\ndf.isna().sum()                               # số ô thiếu mỗi cột\ndf['Age'] = df['Age'].fillna(df['Age'].median())\ndf['Sex'] = df['Sex'].map({'male': 0, 'female': 1})\ndf.groupby('Pclass')['Survived'].mean()       # tỉ lệ sống theo hạng vé\n```\n\n## Vẽ biểu đồ\n```python\nimport matplotlib.pyplot as plt\ndf['Age'].hist(bins=30); plt.title('Phân phối tuổi'); plt.show()\ndf.plot.scatter(x='Age', y='Fare', c='Survived', cmap='coolwarm')\n```\n\n> **Rò rỉ dữ liệu (data leakage).** Tuyệt đối không dùng thông tin của tập test khi làm sạch hay chuẩn hoá. Tính median, mean… **trên tập train** rồi áp sang test.\n\n## Nguồn tham khảo\n- [Kaggle Learn: Python, Pandas](https://www.kaggle.com/learn)\n- [Kaggle: Titanic, bài nhập môn kinh điển](https://www.kaggle.com/competitions/titanic)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-math-linear-algebra",
    "subject": "ai",
    "group": "foundations",
    "level": 2,
    "title": {
      "vi": "Toán cho AI: vector, ma trận, đạo hàm",
      "en": "Math for AI: vectors, matrices, derivatives"
    },
    "summary": {
      "vi": "Tích vô hướng, nhân ma trận, gradient và quy tắc dây chuyền: những gì cần để hiểu mạng nơ-ron.",
      "en": "Dot products, matrix products, gradients and the chain rule: what you need for neural nets."
    },
    "body": "## Vector và tích vô hướng\nMột mẫu dữ liệu là vector $x \\in \\mathbb{R}^d$. Tích vô hướng $w \\cdot x = \\sum_i w_i x_i$ là \"điểm số\" của mô hình tuyến tính. Độ tương đồng cosin:\n$$\\cos(x, y) = \\frac{x \\cdot y}{\\|x\\|\\,\\|y\\|}$$\nđược dùng để so sánh embedding (câu, ảnh).\n\n## Ma trận\nCả lô $n$ mẫu là ma trận $X \\in \\mathbb{R}^{n \\times d}$; một lớp tuyến tính tính $Y = XW + b$ với $W \\in \\mathbb{R}^{d \\times k}$.\n\n## Đạo hàm và gradient\nGradient $\\nabla L(w) = \\left(\\frac{\\partial L}{\\partial w_1}, \\dots, \\frac{\\partial L}{\\partial w_d}\\right)$ chỉ hướng hàm mất mát **tăng nhanh nhất**, nên ta đi ngược lại:\n$$w \\leftarrow w - \\eta \\, \\nabla L(w)$$\n\n> **Quy tắc dây chuyền.** Nếu $L = f(g(w))$ thì $\\frac{dL}{dw} = f'(g(w))\\, g'(w)$. Lan truyền ngược (backpropagation) chỉ là áp dụng quy tắc này từ lớp cuối về lớp đầu.\n\n## Xác suất cần biết\n- Kỳ vọng, phương sai; phân phối chuẩn $\\mathcal{N}(\\mu, \\sigma^2)$.\n- Softmax biến điểm số thành xác suất: $p_i = \\frac{e^{z_i}}{\\sum_j e^{z_j}}$.\n- Định lý Bayes: $P(A \\mid B) = \\frac{P(B \\mid A) P(A)}{P(B)}$.\n\n## Nguồn tham khảo\n- [Mathematics for Machine Learning (sách mở)](https://mml-book.github.io)\n- [3Blue1Brown: Neural Networks (video)](https://www.3blue1brown.com/topics/neural-networks)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-ml-workflow",
    "subject": "ai",
    "group": "ml",
    "level": 1,
    "title": {
      "vi": "Quy trình học máy và đánh giá mô hình",
      "en": "The ML workflow and model evaluation"
    },
    "summary": {
      "vi": "Chia train/validation/test, overfitting và underfitting, cross-validation, ma trận nhầm lẫn, precision, recall, F1, ROC-AUC.",
      "en": "Train/validation/test splits, over/underfitting, cross-validation, confusion matrix, precision, recall, F1, ROC-AUC."
    },
    "body": "## Chia dữ liệu\n- **Train**: để học. **Validation**: để chọn siêu tham số. **Test**: chỉ dùng **một lần** để báo cáo kết quả.\n- **K-fold cross-validation**: chia train thành $k$ phần, lần lượt lấy 1 phần làm validation, trung bình $k$ kết quả. Tin cậy hơn khi dữ liệu ít.\n\n## Overfitting và underfitting\n| | Train | Validation | Cách sửa |\n|---|---|---|---|\n| Underfitting | thấp | thấp | mô hình mạnh hơn, thêm đặc trưng |\n| Overfitting | rất cao | thấp | thêm dữ liệu, regularization, mô hình đơn giản hơn |\n\n## Độ đo phân loại\nMa trận nhầm lẫn với TP, FP, FN, TN:\n$$\\text{Precision} = \\frac{TP}{TP+FP}, \\quad \\text{Recall} = \\frac{TP}{TP+FN}, \\quad F_1 = \\frac{2PR}{P+R}$$\n\n> **Accuracy dễ đánh lừa.** Nếu 99% email không phải spam, mô hình \"luôn đoán không spam\" đạt accuracy 99% nhưng vô dụng. Với dữ liệu lệch, xem F1 hoặc ROC-AUC.\n\n```python\nfrom sklearn.model_selection import train_test_split, cross_val_score\nfrom sklearn.metrics import classification_report, roc_auc_score\nX_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, stratify=y, random_state=0)\nscores = cross_val_score(model, X_tr, y_tr, cv=5, scoring='f1')\nmodel.fit(X_tr, y_tr)\nprint(classification_report(y_te, model.predict(X_te)))\nprint(roc_auc_score(y_te, model.predict_proba(X_te)[:, 1]))\n```\n- **Hồi quy**: MAE, MSE, RMSE, $R^2$.\n\n## Nguồn tham khảo\n- [Tài liệu scikit-learn](https://scikit-learn.org/stable/user_guide.html)\n- [Google Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-linear-logistic",
    "subject": "ai",
    "group": "ml",
    "level": 1,
    "title": {
      "vi": "Hồi quy tuyến tính và hồi quy logistic",
      "en": "Linear and logistic regression"
    },
    "summary": {
      "vi": "Mô hình tuyến tính, hàm mất mát MSE và cross-entropy, regularization L1/L2.",
      "en": "Linear models, MSE and cross-entropy losses, L1/L2 regularisation."
    },
    "body": "## Hồi quy tuyến tính\nDự đoán số thực: $\\hat{y} = w \\cdot x + b$. Mất mát bình phương trung bình:\n$$L = \\frac{1}{n}\\sum_{i}(\\hat{y}_i - y_i)^2$$\nCó nghiệm đóng $w = (X^\\top X)^{-1} X^\\top y$, nhưng thường dùng gradient descent khi dữ liệu lớn.\n\n## Hồi quy logistic (phân loại)\n$$p = \\sigma(w \\cdot x + b) = \\frac{1}{1 + e^{-(w \\cdot x + b)}}$$\nMất mát **binary cross-entropy**: $L = -\\frac{1}{n}\\sum [y \\log p + (1-y)\\log(1-p)]$.\n\n## Regularization\n- **L2 (Ridge):** cộng $\\lambda \\|w\\|_2^2$, làm trọng số nhỏ và mượt.\n- **L1 (Lasso):** cộng $\\lambda \\|w\\|_1$, đẩy nhiều trọng số về đúng 0 → tự chọn đặc trưng.\n\n```python\nfrom sklearn.linear_model import LogisticRegression, Ridge\nfrom sklearn.preprocessing import StandardScaler\nfrom sklearn.pipeline import make_pipeline\nclf = make_pipeline(StandardScaler(), LogisticRegression(C=1.0))   # C = 1/λ\nclf.fit(X_tr, y_tr); print(clf.score(X_te, y_te))\n```\n> **Luôn chuẩn hoá** đặc trưng trước mô hình tuyến tính có regularization, nếu không đặc trưng có đơn vị lớn sẽ bị phạt sai lệch.\n\n## Nguồn tham khảo\n- [Tài liệu scikit-learn](https://scikit-learn.org/stable/user_guide.html)\n- [CS229 Stanford: Lecture notes](https://cs229.stanford.edu/main_notes.pdf)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-knn-trees-svm",
    "subject": "ai",
    "group": "ml",
    "level": 2,
    "title": {
      "vi": "K-NN, cây quyết định, SVM",
      "en": "K-NN, decision trees, SVM"
    },
    "summary": {
      "vi": "Ba mô hình phân loại kinh điển, cách chúng ra quyết định và khi nào nên dùng.",
      "en": "Three classic classifiers, how they decide and when to use each."
    },
    "body": "## K láng giềng gần nhất (K-NN)\nDự đoán bằng **bỏ phiếu** của $k$ điểm train gần nhất. Không cần huấn luyện, nhưng dự đoán chậm $O(nd)$ mỗi điểm và rất nhạy với thang đo → phải chuẩn hoá.\n\n## Cây quyết định\nChia dữ liệu bằng câu hỏi \"đặc trưng $j \\le t$?\", chọn câu hỏi làm giảm **độ hỗn loạn** nhiều nhất:\n$$\\text{Gini} = 1 - \\sum_c p_c^2, \\qquad \\text{Entropy} = -\\sum_c p_c \\log_2 p_c$$\nDễ giải thích, không cần chuẩn hoá, nhưng cây sâu rất dễ overfit → giới hạn `max_depth`, `min_samples_leaf`.\n\n## SVM (máy vector hỗ trợ)\nTìm siêu phẳng phân tách với **lề lớn nhất**. Với dữ liệu không tách tuyến tính, dùng **kernel** (RBF, đa thức) để \"nâng\" dữ liệu lên không gian cao hơn.\n\n```python\nfrom sklearn.neighbors import KNeighborsClassifier\nfrom sklearn.tree import DecisionTreeClassifier\nfrom sklearn.svm import SVC\nfor m in [KNeighborsClassifier(5), DecisionTreeClassifier(max_depth=5), SVC(kernel='rbf', C=3)]:\n    print(type(m).__name__, cross_val_score(make_pipeline(StandardScaler(), m), X, y, cv=5).mean())\n```\n\n## Nguồn tham khảo\n- [Tài liệu scikit-learn](https://scikit-learn.org/stable/user_guide.html)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-ensembles",
    "subject": "ai",
    "group": "ml",
    "level": 2,
    "title": {
      "vi": "Ensemble: Random Forest, Gradient Boosting",
      "en": "Ensembles: random forest, gradient boosting"
    },
    "summary": {
      "vi": "Kết hợp nhiều mô hình yếu thành mô hình mạnh: bagging, random forest, boosting, XGBoost/LightGBM.",
      "en": "Combine weak models into a strong one: bagging, random forests, boosting, XGBoost/LightGBM."
    },
    "body": "## Bagging và Random Forest\nHuấn luyện nhiều cây trên các **mẫu bootstrap** (lấy có hoàn lại), mỗi lần tách chỉ xét ngẫu nhiên một phần đặc trưng, rồi bỏ phiếu. Giảm **phương sai**, rất khó overfit.\n\n## Boosting\nHuấn luyện cây **tuần tự**: cây sau học phần sai số (gradient của mất mát) mà các cây trước còn để lại:\n$$F_m(x) = F_{m-1}(x) + \\eta \\, h_m(x)$$\nGradient Boosting (XGBoost, LightGBM, CatBoost) là \"vua\" của **dữ liệu dạng bảng** trong các cuộc thi.\n\n```python\nfrom sklearn.ensemble import RandomForestClassifier, HistGradientBoostingClassifier\nrf = RandomForestClassifier(n_estimators=500, n_jobs=-1, random_state=0)\ngb = HistGradientBoostingClassifier(learning_rate=0.05, max_iter=500, early_stopping=True)\n```\n\n> **Mẹo thi.** Với bảng số liệu, hãy thử Gradient Boosting trước. Với ảnh, âm thanh, văn bản thì dùng mạng nơ-ron và mô hình pre-trained.\n\n## Tinh chỉnh siêu tham số\n`GridSearchCV`, `RandomizedSearchCV`, hoặc Optuna. Quan trọng nhất với boosting: `learning_rate`, số cây, độ sâu, `min_child_samples`.\n\n## Nguồn tham khảo\n- [Tài liệu scikit-learn](https://scikit-learn.org/stable/user_guide.html)\n- [LightGBM documentation](https://lightgbm.readthedocs.io)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-unsupervised",
    "subject": "ai",
    "group": "ml",
    "level": 2,
    "title": {
      "vi": "Học không giám sát: K-means, PCA, DBSCAN",
      "en": "Unsupervised: K-means, PCA, DBSCAN"
    },
    "summary": {
      "vi": "Phân cụm và giảm chiều: K-means, phân cụm phân cấp, DBSCAN, PCA, t-SNE/UMAP.",
      "en": "Clustering and dimensionality reduction: K-means, hierarchical, DBSCAN, PCA, t-SNE/UMAP."
    },
    "body": "## K-means\n1. Chọn ngẫu nhiên $k$ tâm. 2. Gán mỗi điểm vào tâm gần nhất. 3. Đặt lại tâm = trung bình cụm. Lặp đến khi ổn định.\nChọn $k$ bằng **phương pháp khuỷu tay** (elbow) hoặc **silhouette score**.\n\n```python\nfrom sklearn.cluster import KMeans, DBSCAN\nkm = KMeans(n_clusters=4, n_init=10, random_state=0).fit(X)\nlabels = km.labels_\ndb = DBSCAN(eps=0.5, min_samples=5).fit(X)   # nhãn -1 = nhiễu\n```\n\n## DBSCAN và phân cụm phân cấp\n- **DBSCAN** tìm vùng **mật độ cao**, tự xác định số cụm, phát hiện điểm nhiễu, bắt được cụm hình dạng bất kỳ.\n- **Phân cụm phân cấp** gộp dần hai cụm gần nhất, vẽ thành **dendrogram**.\n\n## PCA\nTìm các hướng có **phương sai lớn nhất** (vector riêng của ma trận hiệp phương sai) và chiếu dữ liệu lên đó. Dùng để nén, khử nhiễu, vẽ dữ liệu nhiều chiều lên 2D.\n```python\nfrom sklearn.decomposition import PCA\nZ = PCA(n_components=2).fit_transform(StandardScaler().fit_transform(X))\n```\n> **t-SNE / UMAP** giữ quan hệ \"gần nhau\" tốt hơn PCA nên đẹp để trực quan hoá, nhưng khoảng cách giữa các cụm trên hình **không có ý nghĩa định lượng**.\n\n## Nguồn tham khảo\n- [Tài liệu scikit-learn](https://scikit-learn.org/stable/user_guide.html)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-feature-engineering",
    "subject": "ai",
    "group": "ml",
    "level": 2,
    "title": {
      "vi": "Xử lý dữ liệu và tạo đặc trưng",
      "en": "Data processing and feature engineering"
    },
    "summary": {
      "vi": "Mã hoá biến phân loại, chuẩn hoá, xử lý mất cân bằng lớp, Pipeline chống rò rỉ dữ liệu.",
      "en": "Encoding categories, scaling, class imbalance and leak-free pipelines."
    },
    "body": "## Mã hoá\n- **One-hot** cho biến phân loại ít giá trị (`OneHotEncoder`).\n- **Ordinal / target encoding** cho biến nhiều giá trị (cẩn thận rò rỉ: phải tính trong từng fold).\n- Ngày giờ → năm, tháng, thứ, giờ; văn bản → độ dài, số từ, TF-IDF.\n\n## Chuẩn hoá\n`StandardScaler` (trung bình 0, độ lệch 1), `MinMaxScaler` (về [0,1]), `log1p` cho cột lệch phải mạnh như thu nhập.\n\n## Dữ liệu mất cân bằng\n`class_weight='balanced'`, lấy mẫu lại (SMOTE, undersampling), và chọn ngưỡng quyết định theo F1 thay vì 0.5.\n\n## Pipeline\n```python\nfrom sklearn.compose import ColumnTransformer\nfrom sklearn.pipeline import Pipeline\nfrom sklearn.impute import SimpleImputer\nfrom sklearn.preprocessing import OneHotEncoder, StandardScaler\npre = ColumnTransformer([\n    ('num', Pipeline([('imp', SimpleImputer(strategy='median')), ('sc', StandardScaler())]), num_cols),\n    ('cat', Pipeline([('imp', SimpleImputer(strategy='most_frequent')), ('oh', OneHotEncoder(handle_unknown='ignore'))]), cat_cols),\n])\nmodel = Pipeline([('pre', pre), ('clf', HistGradientBoostingClassifier())])\n```\n> Pipeline đảm bảo mọi bước \"fit\" chỉ thấy dữ liệu train của từng fold, nên **không rò rỉ**.\n\n## Nguồn tham khảo\n- [Tài liệu scikit-learn](https://scikit-learn.org/stable/user_guide.html)\n- [Kaggle Learn: Feature Engineering](https://www.kaggle.com/learn/feature-engineering)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-neural-networks",
    "subject": "ai",
    "group": "dl",
    "level": 1,
    "title": {
      "vi": "Mạng nơ-ron: perceptron, MLP, lan truyền ngược",
      "en": "Neural networks: perceptron, MLP, backprop"
    },
    "summary": {
      "vi": "Nơ-ron nhân tạo, hàm kích hoạt, hàm mất mát, lan truyền xuôi và ngược.",
      "en": "Artificial neurons, activations, losses, forward and backward passes."
    },
    "body": "## Từ perceptron đến MLP\nMột nơ-ron: $a = \\phi(w \\cdot x + b)$. Xếp nhiều nơ-ron thành lớp, nhiều lớp thành **MLP** (multi-layer perceptron):\n$$h = \\phi(W_1 x + b_1), \\qquad \\hat{y} = \\text{softmax}(W_2 h + b_2)$$\n\n## Hàm kích hoạt\n| Hàm | Công thức | Ghi chú |\n|---|---|---|\n| ReLU | $\\max(0, z)$ | mặc định cho lớp ẩn |\n| Sigmoid | $1/(1+e^{-z})$ | đầu ra nhị phân |\n| Tanh | $\\tanh z$ | đối xứng quanh 0 |\n| GELU | $z\\,\\Phi(z)$ | dùng trong Transformer |\n\n> **Vì sao cần phi tuyến?** Không có $\\phi$, nhiều lớp tuyến tính chồng lên nhau vẫn chỉ là **một** phép tuyến tính.\n\n## Hàm mất mát\nHồi quy: MSE. Phân loại: **cross-entropy** $L = -\\sum_c y_c \\log \\hat{y}_c$.\n\n## Lan truyền ngược\nTính $\\partial L / \\partial W$ cho mọi lớp bằng quy tắc dây chuyền, đi từ lớp cuối về đầu. Các thư viện (PyTorch) làm tự động nhờ **autograd**.\n\n## Nguồn tham khảo\n- [3Blue1Brown: Neural Networks (video)](https://www.3blue1brown.com/topics/neural-networks)\n- [Dive into Deep Learning (d2l.ai), sách mở](https://d2l.ai)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-pytorch-training",
    "subject": "ai",
    "group": "dl",
    "level": 1,
    "title": {
      "vi": "PyTorch: tensor, autograd và vòng huấn luyện",
      "en": "PyTorch: tensors, autograd and the training loop"
    },
    "summary": {
      "vi": "Viết vòng huấn luyện chuẩn với DataLoader, model, optimizer, chạy trên CPU và GPU.",
      "en": "The standard training loop with DataLoader, model and optimiser on CPU or GPU."
    },
    "body": "## Tensor và autograd\n```python\nimport torch\nx = torch.tensor([2.0], requires_grad=True)\ny = x ** 3 + 2 * x\ny.backward()\nprint(x.grad)          # dy/dx = 3x^2 + 2 = 14\n```\n\n## Vòng huấn luyện chuẩn\n```python\nimport torch, torch.nn as nn\nfrom torch.utils.data import DataLoader, TensorDataset\ndevice = 'cuda' if torch.cuda.is_available() else 'cpu'\nmodel = nn.Sequential(nn.Linear(20, 64), nn.ReLU(), nn.Dropout(0.2), nn.Linear(64, 3)).to(device)\nopt = torch.optim.AdamW(model.parameters(), lr=1e-3, weight_decay=1e-2)\nloss_fn = nn.CrossEntropyLoss()\ntrain = DataLoader(TensorDataset(X_tr, y_tr), batch_size=64, shuffle=True)\n\nfor epoch in range(20):\n    model.train()\n    for xb, yb in train:\n        xb, yb = xb.to(device), yb.to(device)\n        opt.zero_grad()\n        loss = loss_fn(model(xb), yb)\n        loss.backward()\n        opt.step()\n    model.eval()\n    with torch.no_grad():\n        acc = (model(X_va.to(device)).argmax(1) == y_va.to(device)).float().mean()\n    print(epoch, loss.item(), acc.item())\n```\n\n> **Ba lỗi kinh điển:** quên `opt.zero_grad()` (gradient cộng dồn), quên `model.eval()` khi đánh giá (Dropout/BatchNorm vẫn chạy), tensor và model nằm khác thiết bị.\n\n## Nguồn tham khảo\n- [PyTorch Tutorials](https://pytorch.org/tutorials/)\n- [Dive into Deep Learning (d2l.ai), sách mở](https://d2l.ai)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-optimization-regularization",
    "subject": "ai",
    "group": "dl",
    "level": 2,
    "title": {
      "vi": "Tối ưu và chống overfitting trong học sâu",
      "en": "Optimisation and regularisation in deep learning"
    },
    "summary": {
      "vi": "SGD, mini-batch, momentum, Adam/AdamW, lịch học, khởi tạo trọng số, dropout, BatchNorm, early stopping.",
      "en": "SGD, mini-batches, momentum, Adam/AdamW, LR schedules, initialisation, dropout, BatchNorm, early stopping."
    },
    "body": "## Các thuật toán tối ưu\n- **SGD mini-batch:** gradient ước lượng trên lô 32–256 mẫu.\n- **Momentum:** $v \\leftarrow \\beta v + \\nabla L$, $w \\leftarrow w - \\eta v$, giúp đi nhanh qua \"thung lũng hẹp\".\n- **Adam:** kết hợp momentum và tự điều chỉnh bước cho từng tham số. **AdamW** tách weight decay ra khỏi gradient, là lựa chọn mặc định hiện nay.\n\n## Tốc độ học\nQuá lớn → mất mát dao động, nổ. Quá nhỏ → học chậm. Dùng **warmup** rồi **cosine decay**, hoặc `OneCycleLR`.\n\n## Chống overfitting\n| Kỹ thuật | Ý tưởng |\n|---|---|\n| Weight decay | phạt trọng số lớn |\n| Dropout | tắt ngẫu nhiên nơ-ron khi huấn luyện |\n| Data augmentation | biến đổi dữ liệu (lật, xoay, cắt ảnh) |\n| Early stopping | dừng khi validation không cải thiện |\n| BatchNorm | chuẩn hoá đầu vào mỗi lớp, ổn định và nhanh hơn |\n\n> **Khởi tạo trọng số** (He cho ReLU, Xavier cho tanh) giữ phương sai tín hiệu ổn định qua các lớp, tránh gradient biến mất hoặc bùng nổ.\n\n## Fine-tuning\nLấy mô hình đã huấn luyện trên dữ liệu lớn, thay lớp cuối, huấn luyện tiếp với **learning rate nhỏ**. Đây là cách nhanh nhất để đạt điểm cao trong đề thi.\n\n## Nguồn tham khảo\n- [Dive into Deep Learning (d2l.ai), sách mở](https://d2l.ai)\n- [fast.ai: Practical Deep Learning](https://course.fast.ai)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-attention-transformer",
    "subject": "ai",
    "group": "dl",
    "level": 3,
    "title": {
      "vi": "Attention và Transformer",
      "en": "Attention and the Transformer"
    },
    "summary": {
      "vi": "Self-attention, multi-head, mã hoá vị trí, kiến trúc encoder/decoder: nền tảng của GPT, BERT, ViT.",
      "en": "Self-attention, multi-head attention, positional encoding, encoder/decoder: the basis of GPT, BERT, ViT."
    },
    "body": "## Self-attention\nMỗi token tạo ba vector: query $q$, key $k$, value $v$. Token $i$ \"chú ý\" tới token $j$ theo độ khớp $q_i \\cdot k_j$:\n$$\\text{Attention}(Q,K,V) = \\text{softmax}\\!\\left(\\frac{QK^\\top}{\\sqrt{d_k}}\\right)V$$\nChia cho $\\sqrt{d_k}$ để softmax không bị bão hoà khi $d_k$ lớn.\n\n## Multi-head\nChạy $h$ attention song song với các phép chiếu khác nhau, ghép lại: mỗi \"đầu\" học một kiểu quan hệ (ngữ pháp, đồng tham chiếu…).\n\n## Khối Transformer\n`x = x + MHA(LayerNorm(x))`, rồi `x = x + MLP(LayerNorm(x))`. Thêm **mã hoá vị trí** vì attention không biết thứ tự.\n\n| Kiểu | Ví dụ | Dùng cho |\n|---|---|---|\n| Encoder | BERT, ViT | phân loại, embedding |\n| Decoder (causal mask) | GPT, Llama | sinh văn bản |\n| Encoder–decoder | T5, Whisper | dịch, tóm tắt, nhận dạng giọng nói |\n\n```python\nimport torch.nn as nn\nlayer = nn.TransformerEncoderLayer(d_model=256, nhead=8, batch_first=True)\nenc = nn.TransformerEncoder(layer, num_layers=4)\n```\n> **Độ phức tạp.** Attention tốn $O(n^2)$ theo độ dài chuỗi $n$, nên mô hình có giới hạn ngữ cảnh.\n\n## Nguồn tham khảo\n- [Attention Is All You Need (2017)](https://arxiv.org/abs/1706.03762)\n- [The Illustrated Transformer](https://jalammar.github.io/illustrated-transformer/)\n- [Dive into Deep Learning (d2l.ai), sách mở](https://d2l.ai)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-autoencoder-generative",
    "subject": "ai",
    "group": "dl",
    "level": 3,
    "title": {
      "vi": "Autoencoder, GAN và mô hình khuếch tán",
      "en": "Autoencoders, GANs and diffusion models"
    },
    "summary": {
      "vi": "Học biểu diễn nén, sinh dữ liệu mới: autoencoder, VAE, GAN, diffusion.",
      "en": "Compressed representations and generation: autoencoders, VAE, GAN, diffusion."
    },
    "body": "## Autoencoder\nEncoder nén $x$ thành mã $z$ nhỏ, decoder dựng lại $\\hat{x}$. Học bằng mất mát dựng lại $\\|x - \\hat{x}\\|^2$. Dùng để khử nhiễu, phát hiện bất thường (mẫu dựng lại kém là mẫu lạ).\n\n## VAE\nMã $z$ là **phân phối** $\\mathcal{N}(\\mu, \\sigma^2)$, thêm mất mát KL để không gian mã liên tục, từ đó lấy mẫu $z$ để sinh dữ liệu mới.\n\n## GAN\nHai mạng thi đấu: **generator** tạo ảnh giả, **discriminator** phân biệt thật/giả.\n$$\\min_G \\max_D \\; \\mathbb{E}[\\log D(x)] + \\mathbb{E}[\\log(1 - D(G(z)))]$$\nKhó huấn luyện (mode collapse), nhưng cho ảnh sắc nét.\n\n## Mô hình khuếch tán (diffusion)\nThêm nhiễu dần vào ảnh qua $T$ bước, rồi huấn luyện mạng **đoán nhiễu** để đi ngược lại. Đây là nền của Stable Diffusion, DALL·E 3, Imagen.\n\n## Nguồn tham khảo\n- [Dive into Deep Learning (d2l.ai), sách mở](https://d2l.ai)\n- [Lilian Weng: What are diffusion models?](https://lilianweng.github.io/posts/2021-07-11-diffusion-models/)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-cnn",
    "subject": "ai",
    "group": "cv",
    "level": 1,
    "title": {
      "vi": "Mạng tích chập (CNN) và phân loại ảnh",
      "en": "CNNs and image classification"
    },
    "summary": {
      "vi": "Tích chập, pooling, các kiến trúc LeNet → ResNet, tăng cường ảnh.",
      "en": "Convolutions, pooling, LeNet → ResNet, image augmentation."
    },
    "body": "## Tích chập\nMột bộ lọc $k \\times k$ trượt trên ảnh, mỗi vị trí tính tích vô hướng. Kích thước đầu ra:\n$$\\left\\lfloor \\frac{n + 2p - k}{s} \\right\\rfloor + 1$$\nvới padding $p$, stride $s$. Ưu điểm: **chia sẻ trọng số** và **bất biến dịch chuyển**, ít tham số hơn MLP rất nhiều.\n\n## Pooling\nMax-pooling $2\\times2$ giảm một nửa kích thước, giữ đặc trưng mạnh nhất.\n\n## Kiến trúc tiêu biểu\nLeNet (1998) → AlexNet (2012) → VGG → **ResNet** (kết nối tắt $y = F(x) + x$, huấn luyện được mạng 100+ lớp) → EfficientNet, ConvNeXt, ViT.\n\n```python\nimport torch.nn as nn\nnet = nn.Sequential(\n    nn.Conv2d(3, 32, 3, padding=1), nn.BatchNorm2d(32), nn.ReLU(), nn.MaxPool2d(2),\n    nn.Conv2d(32, 64, 3, padding=1), nn.BatchNorm2d(64), nn.ReLU(), nn.MaxPool2d(2),\n    nn.AdaptiveAvgPool2d(1), nn.Flatten(), nn.Linear(64, 10))\n```\n\n## Tăng cường ảnh\n```python\nfrom torchvision import transforms as T\naug = T.Compose([T.RandomResizedCrop(224), T.RandomHorizontalFlip(), T.ColorJitter(0.2, 0.2, 0.2), T.ToTensor(),\n                 T.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])])\n```\n\n## Nguồn tham khảo\n- [CS231n Stanford: CNN cho thị giác máy tính](https://cs231n.github.io)\n- [Dive into Deep Learning (d2l.ai), sách mở](https://d2l.ai)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-transfer-detection-seg",
    "subject": "ai",
    "group": "cv",
    "level": 2,
    "title": {
      "vi": "Học chuyển giao, phát hiện và phân đoạn vật thể",
      "en": "Transfer learning, detection and segmentation"
    },
    "summary": {
      "vi": "Dùng ResNet/ViT pre-trained, YOLO/DETR để phát hiện, U-Net để phân đoạn, IoU và mAP.",
      "en": "Pre-trained ResNet/ViT, YOLO/DETR detection, U-Net segmentation, IoU and mAP."
    },
    "body": "## Học chuyển giao\n```python\nimport torchvision, torch.nn as nn\nm = torchvision.models.resnet50(weights='IMAGENET1K_V2')\nfor p in m.parameters(): p.requires_grad = False   # đóng băng xương sống\nm.fc = nn.Linear(m.fc.in_features, num_classes)    # đầu mới\n# Huấn luyện đầu vài epoch, rồi mở băng toàn bộ với lr nhỏ (1e-5 – 1e-4)\n```\n\n## Phát hiện vật thể\nĐầu ra: hộp $(x, y, w, h)$ + lớp + độ tin cậy.\n- **YOLO, SSD:** một lần nhìn, nhanh, dùng cho thời gian thực.\n- **DETR:** dùng Transformer, không cần anchor hay NMS.\n- **IoU** $= \\frac{|A \\cap B|}{|A \\cup B|}$; dự đoán đúng nếu IoU ≥ 0.5. Độ đo tổng hợp: **mAP**.\n\n## Phân đoạn ảnh\nGán nhãn **từng điểm ảnh**. **U-Net**: nhánh nén (encoder) + nhánh giãn (decoder) với kết nối tắt giữ chi tiết. Độ đo: Dice, IoU theo pixel.\n\n## Mô hình ảnh–chữ\n**CLIP** học embedding chung cho ảnh và câu mô tả, cho phép phân loại **zero-shot**: so ảnh với câu \"a photo of a {lớp}\".\n\n## Nguồn tham khảo\n- [CS231n Stanford: CNN cho thị giác máy tính](https://cs231n.github.io)\n- [Ultralytics YOLO docs](https://docs.ultralytics.com)\n- [OpenAI CLIP](https://openai.com/research/clip)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-nlp-basics",
    "subject": "ai",
    "group": "nlp",
    "level": 1,
    "title": {
      "vi": "Xử lý ngôn ngữ tự nhiên cơ bản",
      "en": "NLP basics"
    },
    "summary": {
      "vi": "Tách từ, túi từ, TF-IDF, word embedding, phân loại văn bản; chú ý riêng cho tiếng Việt.",
      "en": "Tokenisation, bag of words, TF-IDF, word embeddings, text classification; notes for Vietnamese."
    },
    "body": "## Từ chữ đến số\n- **Tách token:** từ, từ con (BPE, WordPiece), ký tự. Tiếng Việt có từ ghép nhiều âm tiết (\"học sinh\"), nên cần công cụ tách từ (VnCoreNLP, underthesea) hoặc dùng tokenizer từ con.\n- **Túi từ / TF-IDF:** đếm tần suất, giảm trọng số từ phổ biến:\n$$\\text{tfidf}(t, d) = \\text{tf}(t, d) \\cdot \\log\\frac{N}{\\text{df}(t)}$$\n\n```python\nfrom sklearn.feature_extraction.text import TfidfVectorizer\nfrom sklearn.linear_model import LogisticRegression\nclf = make_pipeline(TfidfVectorizer(ngram_range=(1, 2), min_df=2), LogisticRegression(max_iter=1000))\nclf.fit(texts_tr, y_tr)\n```\n> TF-IDF + logistic regression là **baseline mạnh**, chạy trong vài giây. Luôn làm baseline trước khi dùng mô hình lớn.\n\n## Word embedding\nWord2Vec, GloVe biểu diễn mỗi từ bằng vector dày sao cho từ gần nghĩa ở gần nhau: $\\vec{vua} - \\vec{nam} + \\vec{nữ} \\approx \\vec{hoàng\\ hậu}$.\n\n## Nguồn tham khảo\n- [Hugging Face Course (NLP, Transformers)](https://huggingface.co/learn)\n- [underthesea: NLP tiếng Việt](https://github.com/undertheseanlp/underthesea)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-pretrained-llm",
    "subject": "ai",
    "group": "nlp",
    "level": 2,
    "title": {
      "vi": "Mô hình ngôn ngữ pre-trained: BERT, GPT, LLM",
      "en": "Pre-trained language models: BERT, GPT, LLMs"
    },
    "summary": {
      "vi": "Mô hình ngôn ngữ, BERT để phân loại, GPT để sinh, fine-tune với Hugging Face, prompt và RAG.",
      "en": "Language modelling, BERT for classification, GPT for generation, fine-tuning with Hugging Face, prompting and RAG."
    },
    "body": "## Mô hình ngôn ngữ\nHọc xác suất token tiếp theo $P(x_t \\mid x_{<t})$. Độ đo: **perplexity** $= e^{\\text{cross-entropy}}$, càng thấp càng tốt.\n\n## BERT và GPT\n- **BERT** (encoder, che 15% token rồi đoán lại): tốt cho phân loại, trích xuất. Tiếng Việt có **PhoBERT**.\n- **GPT** (decoder): sinh văn bản. Các LLM mở: Llama, Qwen, Gemma, Mistral.\n\n```python\nfrom transformers import AutoTokenizer, AutoModelForSequenceClassification, Trainer, TrainingArguments\nname = 'vinai/phobert-base'\ntok = AutoTokenizer.from_pretrained(name)\nmodel = AutoModelForSequenceClassification.from_pretrained(name, num_labels=3)\nargs = TrainingArguments('out', learning_rate=2e-5, per_device_train_batch_size=16, num_train_epochs=3, eval_strategy='epoch')\nTrainer(model=model, args=args, train_dataset=ds_tr, eval_dataset=ds_va).train()\n```\n\n## Dùng LLM qua API\n- **Prompt rõ ràng:** vai trò, định dạng đầu ra, vài ví dụ (few-shot).\n- **RAG:** tìm đoạn tài liệu liên quan (bằng embedding) rồi đưa vào prompt, giúp trả lời đúng dữ liệu riêng và giảm bịa.\n- **Âm thanh:** Whisper chuyển giọng nói thành chữ; HuBERT tạo embedding âm thanh.\n\n> **Bảo mật.** Không dán dữ liệu cá nhân hay khoá API vào prompt công khai.\n\n## Nguồn tham khảo\n- [Hugging Face Course (NLP, Transformers)](https://huggingface.co/learn)\n- [PhoBERT (VinAI)](https://github.com/VinAIResearch/PhoBERT)\n- [OpenAI Whisper](https://github.com/openai/whisper)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-olympiad-practice",
    "subject": "ai",
    "group": "olympiad",
    "level": 2,
    "title": {
      "vi": "Luyện đề VOAI/IOAI: chiến thuật làm bài",
      "en": "VOAI/IOAI practice: contest strategy"
    },
    "summary": {
      "vi": "Cách đọc đề, làm baseline, chọn mô hình, quản lý thời gian và tài nguyên GPU, các dạng đề hay gặp.",
      "en": "Reading the task, building a baseline, choosing models, managing time and GPU, common task types."
    },
    "body": "## Quy trình 5 bước trong phòng thi\n1. **Đọc kỹ độ đo** (accuracy, F1-macro, RMSE, IoU…) và định dạng file nộp.\n2. **Baseline trong 20 phút:** mô hình đơn giản nhất chạy được và nộp được.\n3. **Kiểm tra chéo cục bộ** (cross-validation) sao cho điểm cục bộ khớp điểm trên bảng.\n4. **Cải tiến từng bước nhỏ**, ghi lại mỗi lần thử: đặc trưng, mô hình pre-trained, tăng cường dữ liệu, chọn ngưỡng.\n5. **Ensemble** vài mô hình tốt nhất ở cuối giờ.\n\n## Dạng đề hay gặp\n| Dạng | Gợi ý nhanh |\n|---|---|\n| Dữ liệu bảng | Gradient Boosting, tạo đặc trưng |\n| Phân loại ảnh ít dữ liệu | fine-tune ResNet/ViT, augmentation, CLIP zero-shot |\n| Văn bản | TF-IDF baseline → fine-tune BERT nhỏ |\n| Âm thanh | spectrogram + CNN, hoặc embedding từ mô hình âm thanh pre-trained |\n| \"Sửa lỗi mô hình\" | tìm bug: rò rỉ dữ liệu, sai chuẩn hoá, quên eval(), sai shape |\n| Lý thuyết | tính tay attention, kích thước tích chập, số tham số, độ đo |\n\n> **Số tham số lớp Linear(d, k)** là $dk + k$; **Conv2d(c_in, c_out, k)** là $c_{out}(c_{in}k^2 + 1)$. Dạng câu hỏi này rất hay ra.\n\n## Luyện ở đâu\nKaggle (cuộc thi Playground, Getting Started), đề IOAI các năm trên trang chính thức, bộ đề và lộ trình AI trên canuc80k, các nhóm cộng đồng AI cho học sinh. Luôn đọc lời giải của người đứng đầu sau mỗi cuộc thi.\n\n## Nguồn tham khảo\n- [Kaggle Competitions](https://www.kaggle.com/competitions)\n- [IOAI: Educational resources](https://ioai-official.org/resources/)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  },
  {
    "id": "ai-ethics-safety",
    "subject": "ai",
    "group": "olympiad",
    "level": 1,
    "title": {
      "vi": "Đạo đức và an toàn AI",
      "en": "AI ethics and safety"
    },
    "summary": {
      "vi": "Thiên kiến dữ liệu, quyền riêng tư, deepfake, minh bạch và cách dùng AI có trách nhiệm khi học.",
      "en": "Data bias, privacy, deepfakes, transparency and using AI responsibly while studying."
    },
    "body": "## Thiên kiến (bias)\nMô hình học từ dữ liệu nên **lặp lại thiên kiến** trong dữ liệu. Ví dụ: hệ thống tuyển dụng học từ hồ sơ cũ có thể ưu tiên một giới. Cần kiểm tra độ chính xác **theo từng nhóm**, không chỉ trung bình.\n\n## Quyền riêng tư\nDữ liệu cá nhân (ảnh, giọng nói, tin nhắn) cần được đồng ý khi thu thập, ẩn danh khi chia sẻ. Mô hình có thể \"nhớ\" và làm lộ dữ liệu huấn luyện.\n\n## Deepfake và tin giả\nAI tạo ảnh, giọng nói giả rất thật. Kiểm tra nguồn, tìm ảnh gốc, cảnh giác với nội dung gây sốc.\n\n## Minh bạch và giải thích\nSHAP, LIME, Grad-CAM giúp hiểu vì sao mô hình quyết định như vậy. Điều này quan trọng trong y tế, tài chính, pháp luật.\n\n> **Dùng AI khi học.** Hỏi AI để **hiểu** (giải thích, gợi ý, kiểm tra), không chép nguyên lời giải. Gia sư Principia được thiết kế theo kiểu Socratic chính vì lý do này.\n\n## Nguồn tham khảo\n- [UNESCO: Recommendation on the Ethics of AI](https://www.unesco.org/en/artificial-intelligence/recommendation-ethics)\n- [Đề cương IOAI (International Olympiad in AI)](https://ioai-official.org/resources/)\n- [Lộ trình AI cho học sinh trên canuc80k](https://ai.canuc80k.com)"
  }
];
