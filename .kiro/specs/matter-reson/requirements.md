# Requirements Document / 要件定義書

## Introduction / はじめに

Matter-Reson is an anonymous sharing platform that enables users to share real-world facts ("Matter") and create resonance among community members. The system prioritizes accessibility through universal design, maintains user anonymity while ensuring content safety through AI-hybrid moderation, and provides a foundation for future monetization without compromising user experience.

The platform treats all posts equally regardless of category. Post categories ("social issue" and "personal concern") are classification labels only and do not imply any difference in importance, priority, or value. All user contributions are respected and handled with equal care.

Matter-Resonは、ユーザーが現実世界の事実（「Matter」）を共有し、コミュニティメンバー間で共鳴を生み出す匿名共有プラットフォームです。本システムは、ユニバーサルデザインによるアクセシビリティを優先し、AI-ハイブリッドモデレーションによってコンテンツの安全性を確保しながらユーザーの匿名性を維持し、ユーザー体験を損なうことなく将来の収益化の基盤を提供します。

プラットフォームは、カテゴリに関係なくすべての投稿を平等に扱います。投稿カテゴリ（「社会問題」と「個人の悩み」）は分類ラベルに過ぎず、重要度、優先度、価値の違いを意味するものではありません。すべてのユーザーの投稿は尊重され、平等に扱われます。

## Glossary / 用語集

- **Frontend**: The React Native for Web + Tamagui-based user interface（React Native for Web + Tamaguiベースのユーザーインターフェース）
- **Backend**: The Go + PostgreSQL server infrastructure（Go + PostgreSQLサーバーインフラストラクチャ）
- **Theme_System**: The Tamagui-based theming configuration that manages visual presentation（視覚的表現を管理するTamaguiベースのテーマ設定）
- **User**: Any person accessing the platform (guest or registered)（プラットフォームにアクセスする人（ゲストまたは登録ユーザー））
- **Post**: User-generated content shared on the platform（プラットフォーム上で共有されるユーザー生成コンテンツ）
- **Reaction**: User response to a post (custom or predefined)（投稿に対するユーザーの反応（カスタムまたは事前定義））
- **Tag**: User-defined or system-defined category label（ユーザー定義またはシステム定義のカテゴリラベル）
- **Moderation_System**: The AI-hybrid content review system（AI-ハイブリッドコンテンツレビューシステム）
- **Session**: User authentication state stored in LocalStorage/Cookie（LocalStorage/Cookieに保存されるユーザー認証状態）
- **UID**: User identifier (custom or auto-generated)（ユーザー識別子（カスタムまたは自動生成））
- **Password_Policy**: Security level validation for user passwords（ユーザーパスワードのセキュリティレベル検証）
- **Location_Service**: Geographic information handling system（地理情報処理システム）
- **Database**: PostgreSQL relational database（PostgreSQLリレーショナルデータベース）
- **JIS_Code**: Japanese Industrial Standard municipality code（日本工業規格市区町村コード）
- **Security_Level**: Password complexity tier (Lv.1, Lv.2, or Lv.3)（パスワード複雑度レベル（Lv.1、Lv.2、またはLv.3））
- **Post_Category**: Classification of post type: social issue or personal concern（投稿タイプの分類：社会問題または個人の悩み）
- **Location_Detail_Level**: Precision level of location information: municipality level or detailed location（位置情報の精度レベル：市区町村レベルまたは詳細な位置情報）

## Requirements / 要件

### Requirement 1: Universal Theme System / ユニバーサルテーマシステム

**User Story:** As a user, I want to select from multiple visual themes, so that I can use the platform comfortably regardless of my visual needs or preferences.

**ユーザーストーリー:** ユーザーとして、複数の視覚テーマから選択できるようにしたい。そうすることで、視覚的なニーズや好みに関係なく、快適にプラットフォームを使用できるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Theme_System SHALL provide exactly four theme options: Standard Light, Standard Dark, Universal Senior, and Universal Children
   - Theme_Systemは、Standard Light、Standard Dark、Universal Senior、Universal Childrenの正確に4つのテーマオプションを提供しなければならない
2. WHEN a user selects a theme, THE Frontend SHALL apply the theme instantly without page reload
   - ユーザーがテーマを選択したとき、Frontendはページリロードなしで即座にテーマを適用しなければならない
3. THE Theme_System SHALL persist the user's theme selection across sessions
   - Theme_Systemは、セッション間でユーザーのテーマ選択を永続化しなければならない
4. WHERE Universal Senior theme is active, THE Frontend SHALL increase font sizes by at least 1.5x compared to Standard themes
   - Universal Seniorテーマがアクティブな場合、Frontendは標準テーマと比較してフォントサイズを少なくとも1.5倍に拡大しなければならない
5. WHERE Universal Senior theme is active, THE Frontend SHALL increase tap target areas to minimum 48x48 pixels
   - Universal Seniorテーマがアクティブな場合、Frontendはタップターゲット領域を最小48x48ピクセルに拡大しなければならない
6. WHERE Universal Senior theme is active, THE Frontend SHALL apply high contrast color ratios meeting WCAG AAA standards
   - Universal Seniorテーマがアクティブな場合、FrontendはWCAG AAA基準を満たす高コントラスト色比率を適用しなければならない
7. WHERE Universal Children theme is active, THE Frontend SHALL prioritize icon-based navigation over text-based navigation
   - Universal Childrenテーマがアクティブな場合、Frontendはテキストベースのナビゲーションよりもアイコンベースのナビゲーションを優先しなければならない
8. WHEN displaying social issue posts, THE Frontend SHALL apply a distinct hue while maintaining the active theme
   - 社会問題の投稿を表示するとき、Frontendはアクティブなテーマを維持しながら独特の色相を適用しなければならない
9. WHEN displaying personal concern posts, THE Frontend SHALL apply a different distinct hue while maintaining the active theme
   - 個人的な懸念の投稿を表示するとき、Frontendはアクティブなテーマを維持しながら異なる独特の色相を適用しなければならない
10. THE Theme_System SHALL define all theme configurations in tamagui.config.ts
    - Theme_Systemは、すべてのテーマ設定をtagmagui.config.tsで定義しなければならない

### Requirement 2: Guest-First Authentication / ゲスト優先認証

**User Story:** As a new visitor, I want to use the platform immediately without registration, so that I can evaluate the service before committing to an account.

**ユーザーストーリー:** 新規訪問者として、登録なしで即座にプラットフォームを使用したい。そうすることで、アカウント作成前にサービスを評価できるようにするため。

#### Acceptance Criteria / 受入基準

1. WHEN a user first accesses the platform, THE Backend SHALL create a guest session automatically
   - ユーザーが初めてプラットフォームにアクセスしたとき、Backendは自動的にゲストセッションを作成しなければならない
2. THE Session SHALL persist user state in LocalStorage for web clients
   - SessionはWebクライアントのLocalStorageにユーザー状態を永続化しなければならない
3. THE Session SHALL persist user state in Cookie for web clients as fallback
   - SessionはWebクライアントのフォールバックとしてCookieにユーザー状態を永続化しなければならない
4. WHEN a guest user creates content, THE Backend SHALL associate the content with the guest session
   - ゲストユーザーがコンテンツを作成したとき、Backendはコンテンツをゲストセッションに関連付けなければならない
5. THE Frontend SHALL allow guest users to access all core features without registration prompts
   - Frontendは、ゲストユーザーが登録プロンプトなしですべてのコア機能にアクセスできるようにしなければならない
6. WHERE a user is a guest user, THE Backend SHALL enforce a limit of one reaction per reaction type per post
   - ユーザーがゲストユーザーである場合、Backendは1投稿につき同一のリアクションタイプを1回までに制限しなければならない
7. WHERE a user is a registered user, THE Backend SHALL not apply reaction limits
   - ユーザーが登録ユーザーである場合、Backendはリアクション制限を適用しないものとする

### Requirement 3: User Identification System / ユーザー識別システム

**User Story:** As a user, I want to create a custom identifier or generate one automatically, so that I can maintain a consistent identity across sessions.

**ユーザーストーリー:** ユーザーとして、カスタム識別子を作成するか自動生成したい。そうすることで、セッション間で一貫したアイデンティティを維持できるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Frontend SHALL provide a text input field for custom UID entry
   - Frontendは、カスタムUID入力用のテキスト入力フィールドを提供しなければならない
2. THE Frontend SHALL provide an auto-generate button for UID creation
   - Frontendは、UID作成用の自動生成ボタンを提供しなければならない
3. WHEN the auto-generate button is clicked, THE Frontend SHALL create a unique UID using a cryptographically secure random generator
   - 自動生成ボタンがクリックされたとき、Frontendは暗号学的に安全な乱数生成器を使用して一意のUIDを作成しなければならない
4. THE Backend SHALL validate UID uniqueness before account creation
   - Backendは、アカウント作成前にUIDの一意性を検証しなければならない
5. WHEN a UID collision is detected, THE Backend SHALL return an error message to the Frontend
   - UIDの衝突が検出されたとき、BackendはFrontendにエラーメッセージを返さなければならない
6. THE Backend SHALL store UIDs in the Database with a unique constraint
   - Backendは、一意制約を持つDatabaseにUIDを保存しなければならない

### Requirement 4: Three-Tier Password Security / 3段階パスワードセキュリティ

**User Story:** As a user, I want to choose my password security level, so that I can balance convenience and security according to my needs.

**ユーザーストーリー:** ユーザーとして、パスワードのセキュリティレベルを選択したい。そうすることで、自分のニーズに応じて利便性とセキュリティのバランスを取れるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Frontend SHALL provide a toggle interface for selecting Security_Level: Lv.1, Lv.2, or Lv.3
   - Frontendは、Security_Levelを選択するためのトグルインターフェースを提供しなければならない：Lv.1、Lv.2、またはLv.3
2. WHERE Security_Level is Lv.1, THE Password_Policy SHALL require exactly 4 numeric digits
   - Security_LevelがLv.1の場合、Password_Policyは正確に4桁の数字を要求しなければならない
3. WHERE Security_Level is Lv.2, THE Password_Policy SHALL require exactly 6 alphanumeric characters
   - Security_LevelがLv.2の場合、Password_Policyは正確に6文字の英数字を要求しなければならない
4. WHERE Security_Level is Lv.3, THE Password_Policy SHALL require at least 8 characters including symbols
   - Security_LevelがLv.3の場合、Password_Policyは記号を含む少なくとも8文字を要求しなければならない
5. WHEN a user enters a password, THE Frontend SHALL validate the password against the selected Security_Level in real-time
   - ユーザーがパスワードを入力したとき、Frontendは選択されたSecurity_Levelに対してリアルタイムでパスワードを検証しなければならない
6. WHEN password validation fails, THE Frontend SHALL display specific error messages indicating the requirement
   - パスワード検証が失敗したとき、Frontendは要件を示す具体的なエラーメッセージを表示しなければならない
7. WHERE Security_Level is Lv.1 or Lv.2, THE Frontend SHALL display a security warning message
   - Security_LevelがLv.1またはLv.2の場合、Frontendはセキュリティ警告メッセージを表示しなければならない
8. THE Password_Policy SHALL be implemented as a reusable TypeScript custom hook named usePasswordPolicy
   - Password_Policyは、usePasswordPolicyという名前の再利用可能なTypeScriptカスタムフックとして実装されなければならない
9. THE usePasswordPolicy hook SHALL function identically in React Native for Web and React Native mobile environments
   - usePasswordPolicyフックは、React Native for WebとReact Nativeモバイル環境で同一に機能しなければならない

### Requirement 5: Content Moderation System / コンテンツモデレーションシステム

**User Story:** As a user, I want my posts to appear immediately while ensuring community safety, so that I can share timely information without unnecessary delays.

**ユーザーストーリー:** ユーザーとして、コミュニティの安全性を確保しながら投稿を即座に表示したい。そうすることで、不必要な遅延なくタイムリーな情報を共有できるようにするため。

#### Acceptance Criteria / 受入基準

1. WHEN a user submits a post, THE Backend SHALL publish the post body immediately
   - ユーザーが投稿を送信したとき、Backendは投稿本文を即座に公開しなければならない
2. WHEN a post is published before moderation completion, THE Frontend SHALL display a "under review" badge on the post
   - モデレーション完了前に投稿が公開されたとき、Frontendは投稿に「審査中」バッジを表示しなければならない
3. WHEN a user creates a custom tag, THE Moderation_System SHALL queue the tag for AI review
   - ユーザーがカスタムタグを作成したとき、Moderation_SystemはタグをAIレビューのキューに入れなければならない
4. WHILE a custom tag is under review, THE Backend SHALL hide the tag from other users
   - カスタムタグが審査中の間、Backendは他のユーザーからタグを非表示にしなければならない
5. WHILE a custom tag is under review, THE Frontend SHALL display the tag to the tag creator
   - カスタムタグが審査中の間、Frontendはタグ作成者にタグを表示しなければならない
6. WHEN a user creates a custom reaction, THE Moderation_System SHALL queue the reaction for AI review
   - ユーザーがカスタムリアクションを作成したとき、Moderation_SystemはリアクションをAIレビューのキューに入れなければならない
7. WHILE a custom reaction is under review, THE Backend SHALL hide the reaction from other users
   - カスタムリアクションが審査中の間、Backendは他のユーザーからリアクションを非表示にしなければならない
8. WHILE a custom reaction is under review, THE Frontend SHALL display the reaction to the reaction creator
   - カスタムリアクションが審査中の間、Frontendはリアクション作成者にリアクションを表示しなければならない
9. WHEN AI moderation completes, THE Backend SHALL update the content visibility status
   - AIモデレーションが完了したとき、Backendはコンテンツの可視性ステータスを更新しなければならない
10. WHEN moderation approves content, THE Backend SHALL make the content visible to all users
    - モデレーションがコンテンツを承認したとき、Backendはすべてのユーザーにコンテンツを表示しなければならない
11. WHILE a post contains inappropriate words AND is under AI review, THE Frontend SHALL display a wavy underline (nami-sen) or special decoration on the flagged portions to the post author
    - 投稿に不適切なワードが含まれAI審議中の間、Frontendは投稿者に対して該当箇所に波線（nami-sen）または特殊な装飾を表示しなければならない
12. WHILE a post is under AI review for inappropriate content, THE Backend SHALL hide the flagged portions from other users
    - 投稿が不適切なコンテンツのAI審議中の間、Backendは他のユーザーから該当箇所を非表示にしなければならない

### Requirement 6: Location Information Handling / 位置情報処理

**User Story:** As a user, I want to optionally share location context with appropriate detail level based on post category, so that I can choose whether to provide location information and maintain privacy for personal concerns while providing precise information for social issues when desired.

**ユーザーストーリー:** ユーザーとして、投稿カテゴリに基づいて適切な詳細レベルで位置情報のコンテキストをオプションで共有したい。そうすることで、位置情報を提供するかどうかを選択でき、個人の悩みではプライバシーを維持しながら、必要に応じて社会問題では正確な情報を提供できるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Frontend SHALL provide an option for users to choose whether to provide location information for all post categories
   - Frontendは、すべての投稿カテゴリにおいて位置情報を提供するかどうかを選択するオプションを提供しなければならない
2. WHEN a user chooses not to provide location information, THE Backend SHALL store location fields as null
   - ユーザーが位置情報を提供しないことを選択したとき、Backendは位置情報フィールドをnullとして保存しなければならない
3. WHERE post category is personal concern AND user provides location, THE Location_Service SHALL convert coordinates to JIS_Code municipality level
   - 投稿カテゴリが個人の悩みでユーザーが位置情報を提供する場合、Location_Serviceは座標をJIS_Code市区町村レベルに変換しなければならない
4. WHERE post category is social issue AND user provides location, THE Frontend SHALL provide a location detail selector with options: municipality level only, or detailed location including store name and coordinates
   - 投稿カテゴリが社会問題でユーザーが位置情報を提供する場合、Frontendは位置情報詳細度セレクターを提供しなければならない：市区町村レベルのみ、または店舗名と座標を含む詳細な位置情報
5. WHERE post category is social issue AND user selects detailed location, THE Backend SHALL store both JIS_Code and precise coordinates in the Database
   - 投稿カテゴリが社会問題でユーザーが詳細な位置情報を選択した場合、BackendはJIS_Codeと正確な座標の両方をDatabaseに保存しなければならない
6. WHERE post category is social issue AND user selects detailed location, THE Backend SHALL store store name in the Database
   - 投稿カテゴリが社会問題でユーザーが詳細な位置情報を選択した場合、Backendは店舗名をDatabaseに保存しなければならない
7. WHERE post category is social issue AND user selects municipality level only, THE Location_Service SHALL convert coordinates to JIS_Code municipality level
   - 投稿カテゴリが社会問題でユーザーが市区町村レベルのみを選択した場合、Location_Serviceは座標をJIS_Code市区町村レベルに変換しなければならない
8. WHERE post category is personal concern AND user provides location, THE Backend SHALL store location data as JIS_Code only in the Database
   - 投稿カテゴリが個人の悩みでユーザーが位置情報を提供する場合、Backendは位置データをJIS_CodeのみとしてDatabaseに保存しなければならない
9. WHEN displaying location information for personal concern posts, THE Frontend SHALL show municipality name derived from JIS_Code only
   - 個人の悩み投稿の位置情報を表示するとき、FrontendはJIS_Codeから導出された市区町村名のみを表示しなければならない
10. WHEN displaying location information for social issue posts with detailed location, THE Frontend SHALL show store name and provide precise map coordinates
    - 詳細な位置情報を持つ社会問題投稿の位置情報を表示するとき、Frontendは店舗名を表示し、正確な地図座標を提供しなければならない
11. WHEN displaying location information for social issue posts with municipality level only, THE Frontend SHALL show municipality name derived from JIS_Code only
    - 市区町村レベルのみの社会問題投稿の位置情報を表示するとき、FrontendはJIS_Codeから導出された市区町村名のみを表示しなければならない
12. WHEN a post has no location information, THE Frontend SHALL display an indicator showing location was not provided
    - 投稿に位置情報がない場合、Frontendは位置情報が提供されなかったことを示すインジケーターを表示しなければならない
13. THE Frontend SHALL provide an external map link for location visualization only when location information is available
    - Frontendは、位置情報が利用可能な場合にのみ、位置情報の視覚化のための外部マップリンクを提供しなければならない
14. IF coordinate-to-municipality conversion fails, THEN THE Location_Service SHALL attempt to derive municipality from address data
    - 座標から市区町村への変換が失敗した場合、Location_Serviceは住所データから市区町村を導出しようと試みなければならない
15. IF address-to-municipality conversion fails, THEN THE Location_Service SHALL store location as null and log the error
    - 住所から市区町村への変換が失敗した場合、Location_Serviceは位置をnullとして保存し、エラーをログに記録しなければならない

### Requirement 7: Post Data Structure / 投稿データ構造

**User Story:** As a platform operator, I want post data structured for future analytics, so that I can generate valuable insights while maintaining user anonymity.

**ユーザーストーリー:** プラットフォーム運営者として、将来の分析のために投稿データを構造化したい。そうすることで、ユーザーの匿名性を維持しながら価値ある洞察を生成できるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Database SHALL store posts with fields: post_id, user_id, content, category, location_jis_code (nullable), created_at, updated_at, moderation_status
   - Databaseは、次のフィールドを持つ投稿を保存しなければならない：post_id、user_id、content、category、location_jis_code（nullable）、created_at、updated_at、moderation_status
2. THE Database SHALL index posts by category for efficient filtering
   - Databaseは、効率的なフィルタリングのためにcategoryで投稿をインデックス化しなければならない
3. THE Database SHALL index posts by location_jis_code for geographic aggregation
   - Databaseは、地理的集約のためにlocation_jis_codeで投稿をインデックス化しなければならない
4. THE Database SHALL index posts by created_at for temporal analysis
   - Databaseは、時系列分析のためにcreated_atで投稿をインデックス化しなければならない
5. THE Database SHALL enforce referential integrity between posts and users
   - Databaseは、投稿とユーザー間の参照整合性を強制しなければならない
6. THE Backend SHALL support aggregation queries that group posts by category, location, and time period without exposing individual user identities
   - Backendは、個々のユーザーIDを公開せずに、カテゴリ、位置、期間で投稿をグループ化する集約クエリをサポートしなければならない

### Requirement 8: Reaction Data Structure / リアクションデータ構造

**User Story:** As a platform operator, I want reaction data structured for analytics, so that I can understand user engagement patterns.

**ユーザーストーリー:** プラットフォーム運営者として、分析のためにリアクションデータを構造化したい。そうすることで、ユーザーエンゲージメントパターンを理解できるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Database SHALL store reactions with fields: reaction_id, post_id, user_id, reaction_type, custom_reaction_content, created_at, moderation_status
   - Databaseは、次のフィールドを持つリアクションを保存しなければならない：reaction_id、post_id、user_id、reaction_type、custom_reaction_content、created_at、moderation_status
2. THE Database SHALL index reactions by post_id for efficient retrieval
   - Databaseは、効率的な取得のためにpost_idでリアクションをインデックス化しなければならない
3. THE Database SHALL index reactions by reaction_type for aggregation
   - Databaseは、集約のためにreaction_typeでリアクションをインデックス化しなければならない
4. THE Database SHALL enforce referential integrity between reactions and posts
   - Databaseは、リアクションと投稿間の参照整合性を強制しなければならない
5. THE Backend SHALL support counting reactions per post without exposing individual user identities
   - Backendは、個々のユーザーIDを公開せずに投稿ごとのリアクション数をカウントすることをサポートしなければならない
6. WHERE a user is a guest user, THE Backend SHALL prevent duplicate reactions of the same type on the same post
   - ユーザーがゲストユーザーである場合、Backendは同じ投稿に対する同じタイプの重複リアクションを防止しなければならない
7. THE Backend SHALL create a unique constraint on (post_id, user_id, reaction_type) for guest users to enforce reaction limits
   - Backendは、リアクション制限を強制するため、ゲストユーザーに対して(post_id, user_id, reaction_type)に一意制約を作成しなければならない

### Requirement 9: Monetization Data Foundation / 収益化データ基盤

**User Story:** As a platform operator, I want data structured to support future monetization, so that I can generate revenue without impacting user experience.

**ユーザーストーリー:** プラットフォーム運営者として、将来の収益化をサポートするためにデータを構造化したい。そうすることで、ユーザー体験に影響を与えずに収益を生成できるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Database SHALL support aggregation queries for generating anonymized data reports
   - Databaseは、匿名化されたデータレポートを生成するための集約クエリをサポートしなければならない
2. THE Backend SHALL provide API endpoints for exporting aggregated data by region, category, and time period
   - Backendは、地域、カテゴリ、期間別に集約されたデータをエクスポートするためのAPIエンドポイントを提供しなければならない
3. THE Database SHALL maintain data normalization to support efficient reporting queries
   - Databaseは、効率的なレポートクエリをサポートするためにデータ正規化を維持しなければならない
4. THE Frontend SHALL reserve designated areas for context-based advertising placement
   - Frontendは、コンテキストベースの広告配置のための指定領域を確保しなければならない
5. THE Frontend SHALL provide a donation/support button interface
   - Frontendは、寄付/サポートボタンインターフェースを提供しなければならない
6. THE Backend SHALL log advertising impressions without tracking individual users
   - Backendは、個々のユーザーを追跡せずに広告インプレッションをログに記録しなければならない

### Requirement 10: Cross-Platform Code Reusability / クロスプラットフォームコード再利用性

**User Story:** As a developer, I want business logic separated from UI components, so that I can port the application to native mobile platforms with minimal effort.

**ユーザーストーリー:** 開発者として、ビジネスロジックをUIコンポーネントから分離したい。そうすることで、最小限の労力でアプリケーションをネイティブモバイルプラットフォームに移植できるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Frontend SHALL implement business logic in custom hooks stored in a dedicated hooks directory
   - Frontendは、専用のhooksディレクトリに保存されたカスタムフックでビジネスロジックを実装しなければならない
2. THE Frontend SHALL implement utility functions in a dedicated utils directory
   - Frontendは、専用のutilsディレクトリでユーティリティ関数を実装しなければならない
3. THE Frontend SHALL separate UI components from business logic
   - Frontendは、UIコンポーネントをビジネスロジックから分離しなければならない
4. THE usePasswordPolicy hook SHALL contain no platform-specific dependencies
   - usePasswordPolicyフックは、プラットフォーム固有の依存関係を含んではならない
5. THE Frontend SHALL use Tamagui components that support both web and native platforms
   - Frontendは、Webとネイティブプラットフォームの両方をサポートするTamaguiコンポーネントを使用しなければならない
6. WHEN porting to React Native mobile, THE Frontend SHALL reuse all hooks and utilities without modification
   - React Nativeモバイルに移植するとき、Frontendは変更なしですべてのフックとユーティリティを再利用しなければならない

### Requirement 11: Database Schema for Posts / 投稿用データベーススキーマ

**User Story:** As a developer, I want a well-defined posts table schema, so that I can implement the backend with clear data structure requirements.

**ユーザーストーリー:** 開発者として、明確に定義された投稿テーブルスキーマが欲しい。そうすることで、明確なデータ構造要件でバックエンドを実装できるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Database SHALL define a posts table with the following columns: post_id (UUID primary key), user_id (VARCHAR foreign key), content (TEXT), category (VARCHAR), location_jis_code (VARCHAR nullable), location_store_name (VARCHAR nullable), location_latitude (DECIMAL nullable), location_longitude (DECIMAL nullable), location_detail_level (VARCHAR nullable), created_at (TIMESTAMP), updated_at (TIMESTAMP), moderation_status (VARCHAR)
   - Databaseは、次のカラムを持つpostsテーブルを定義しなければならない：post_id（UUID主キー）、user_id（VARCHAR外部キー）、content（TEXT）、category（VARCHAR）、location_jis_code（VARCHAR nullable）、location_store_name（VARCHAR nullable）、location_latitude（DECIMAL nullable）、location_longitude（DECIMAL nullable）、location_detail_level（VARCHAR nullable）、created_at（TIMESTAMP）、updated_at（TIMESTAMP）、moderation_status（VARCHAR）
2. THE Database SHALL create an index on posts(category)
   - Databaseは、posts(category)にインデックスを作成しなければならない
3. THE Database SHALL create an index on posts(location_jis_code)
   - Databaseは、posts(location_jis_code)にインデックスを作成しなければならない
4. THE Database SHALL create an index on posts(created_at)
   - Databaseは、posts(created_at)にインデックスを作成しなければならない
5. THE Database SHALL create an index on posts(user_id)
   - Databaseは、posts(user_id)にインデックスを作成しなければならない
6. THE Database SHALL set default value for moderation_status to 'pending'
   - Databaseは、moderation_statusのデフォルト値を'pending'に設定しなければならない
7. THE Database SHALL set default value for created_at to current timestamp
   - Databaseは、created_atのデフォルト値を現在のタイムスタンプに設定しなければならない
8. THE Database SHALL set default value for updated_at to current timestamp
   - Databaseは、updated_atのデフォルト値を現在のタイムスタンプに設定しなければならない
9. WHERE category is 'personal_concern' AND location information is provided, THE Database SHALL enforce location_store_name, location_latitude, and location_longitude to be null
   - categoryが'personal_concern'で位置情報が提供される場合、Databaseはlocation_store_name、location_latitude、location_longitudeをnullに強制しなければならない
10. WHERE location information is not provided, THE Database SHALL store all location fields as null
    - 位置情報が提供されない場合、Databaseはすべての位置情報フィールドをnullとして保存しなければならない

### Requirement 12: Database Schema for Reactions / リアクション用データベーススキーマ

**User Story:** As a developer, I want a well-defined reactions table schema, so that I can implement reaction functionality with clear data structure requirements.

**ユーザーストーリー:** 開発者として、明確に定義されたリアクションテーブルスキーマが欲しい。そうすることで、明確なデータ構造要件でリアクション機能を実装できるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Database SHALL define a reactions table with the following columns: reaction_id (UUID primary key), post_id (UUID foreign key), user_id (VARCHAR foreign key), reaction_type (VARCHAR), custom_reaction_content (TEXT nullable), created_at (TIMESTAMP), moderation_status (VARCHAR)
   - Databaseは、次のカラムを持つreactionsテーブルを定義しなければならない：reaction_id（UUID主キー）、post_id（UUID外部キー）、user_id（VARCHAR外部キー）、reaction_type（VARCHAR）、custom_reaction_content（TEXT nullable）、created_at（TIMESTAMP）、moderation_status（VARCHAR）
2. THE Database SHALL create an index on reactions(post_id)
   - Databaseは、reactions(post_id)にインデックスを作成しなければならない
3. THE Database SHALL create an index on reactions(reaction_type)
   - Databaseは、reactions(reaction_type)にインデックスを作成しなければならない
4. THE Database SHALL create an index on reactions(user_id)
   - Databaseは、reactions(user_id)にインデックスを作成しなければならない
5. THE Database SHALL set default value for moderation_status to 'approved' for predefined reaction types
   - Databaseは、事前定義されたリアクションタイプのmoderation_statusのデフォルト値を'approved'に設定しなければならない
6. THE Database SHALL set default value for moderation_status to 'pending' for custom reactions
   - Databaseは、カスタムリアクションのmoderation_statusのデフォルト値を'pending'に設定しなければならない
7. THE Database SHALL set default value for created_at to current timestamp
   - Databaseは、created_atのデフォルト値を現在のタイムスタンプに設定しなければならない

### Requirement 13: Tamagui Configuration File / Tamagui設定ファイル

**User Story:** As a developer, I want a Tamagui configuration template, so that I can implement the theme system with clear structure requirements.

**ユーザーストーリー:** 開発者として、Tamagui設定テンプレートが欲しい。そうすることで、明確な構造要件でテーマシステムを実装できるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Theme_System SHALL define all themes in a file named tamagui.config.ts
   - Theme_Systemは、tamagui.config.tsという名前のファイルですべてのテーマを定義しなければならない
2. THE tamagui.config.ts file SHALL export a configuration object containing theme definitions for Standard Light, Standard Dark, Universal Senior, and Universal Children
   - tamagui.config.tsファイルは、Standard Light、Standard Dark、Universal Senior、Universal Childrenのテーマ定義を含む設定オブジェクトをエクスポートしなければならない
3. THE tamagui.config.ts file SHALL define color tokens for social issue posts
   - tamagui.config.tsファイルは、社会問題投稿用のカラートークンを定義しなければならない
4. THE tamagui.config.ts file SHALL define color tokens for personal concern posts
   - tamagui.config.tsファイルは、個人的な懸念投稿用のカラートークンを定義しなければならない
5. THE tamagui.config.ts file SHALL define font size tokens with scaling factors for Universal Senior theme
   - tamagui.config.tsファイルは、Universal Seniorテーマ用のスケーリング係数を持つフォントサイズトークンを定義しなければならない
6. THE tamagui.config.ts file SHALL define spacing tokens with increased values for Universal Senior theme
   - tamagui.config.tsファイルは、Universal Seniorテーマ用の増加した値を持つスペーシングトークンを定義しなければならない
7. THE tamagui.config.ts file SHALL define color contrast ratios meeting accessibility standards
   - tamagui.config.tsファイルは、アクセシビリティ基準を満たす色コントラスト比を定義しなければならない

### Requirement 14: Future Platform Integration / 将来のプラットフォーム統合

**User Story:** As a platform operator, I want the database designed for future integration with other projects, so that I can expand the ecosystem without major refactoring.

**ユーザーストーリー:** プラットフォーム運営者として、他のプロジェクトとの将来の統合のためにデータベースを設計したい。そうすることで、大規模なリファクタリングなしでエコシステムを拡張できるようにするため。

#### Acceptance Criteria / 受入基準

1. THE Database SHALL use JIS_Code as a common key for cross-project location data integration
   - Databaseは、プロジェクト間の位置データ統合のための共通キーとしてJIS_Codeを使用しなければならない
2. THE Database SHALL use UID as a common key for potential cross-project user identification
   - Databaseは、潜在的なプロジェクト間のユーザー識別のための共通キーとしてUIDを使用しなければならない
3. THE Database SHALL create indexes on JIS_Code fields to support efficient join operations
   - Databaseは、効率的な結合操作をサポートするためにJIS_Codeフィールドにインデックスを作成しなければならない
4. THE Database SHALL create indexes on UID fields to support efficient join operations
   - Databaseは、効率的な結合操作をサポートするためにUIDフィールドにインデックスを作成しなければならない
5. THE Backend SHALL design API responses to support future data federation scenarios
   - Backendは、将来のデータフェデレーションシナリオをサポートするためにAPIレスポンスを設計しなければならない
6. THE Database SHALL store JIS_Code as a string type with exactly 5 digits using zero-padding format
   - Databaseは、JIS_Codeをゼロパディング形式で正確に5桁の文字列型として保存しなければならない
7. THE Database SHALL enforce JIS_Code format as VARCHAR(5) to enable cross-database queries with Project B MongoDB
   - Databaseは、Project BのMongoDBとのクロスデータベースクエリを可能にするため、JIS_Code形式をVARCHAR(5)として強制しなければならない
8. THE Database SHALL create indexes on all JIS_Code fields to support efficient cross-project join operations
   - Databaseは、効率的なプロジェクト間結合操作をサポートするため、すべてのJIS_Codeフィールドにインデックスを作成しなければならない
