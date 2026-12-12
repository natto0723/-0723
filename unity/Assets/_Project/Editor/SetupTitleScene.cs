#if UNITY_EDITOR
using UnityEditor;
using UnityEditor.Events;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.EventSystems;
using UnityEngine.UI;

// メニュー「Selectear → Setup Title Scene」を押すと、タイトル＆ホームのシーンを自動で組み立てる
public static class SetupTitleScene
{
    const string Root = "Assets/_Project/";
    const string ScenePath = Root + "Scenes/Title.unity";

    [MenuItem("Selectear/Setup Title Scene")]
    public static void Build()
    {
        if (!EditorSceneManager.SaveCurrentModifiedScenesIfUserWantsTo()) return;
        PrepareImports();

        var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

        // カメラ
        var camGo = new GameObject("Main Camera");
        var cam = camGo.AddComponent<Camera>();
        cam.orthographic = true;
        cam.clearFlags = CameraClearFlags.SolidColor;
        cam.backgroundColor = new Color(0.03f, 0.02f, 0.05f);
        camGo.tag = "MainCamera";
        camGo.transform.position = new Vector3(0, 0, -10);

        // Canvas（PC と iPhone の両方に合わせる）
        var canvasGo = new GameObject("Canvas", typeof(Canvas), typeof(CanvasScaler), typeof(GraphicRaycaster));
        canvasGo.GetComponent<Canvas>().renderMode = RenderMode.ScreenSpaceOverlay;
        var scaler = canvasGo.GetComponent<CanvasScaler>();
        scaler.uiScaleMode = CanvasScaler.ScaleMode.ScaleWithScreenSize;
        scaler.referenceResolution = new Vector2(1920, 1080);
        scaler.matchWidthOrHeight = 0.5f;

        // EventSystem（Unity 6 の新しい Input System に対応）
        var es = new GameObject("EventSystem", typeof(EventSystem));
#if ENABLE_INPUT_SYSTEM
        es.AddComponent<UnityEngine.InputSystem.UI.InputSystemUIInputModule>();
#else
        es.AddComponent<StandaloneInputModule>();
#endif

        var font = AssetDatabase.LoadAssetAtPath<Font>(Root + "Fonts/IPAPGothic.ttf");

        // ---------- タイトル ----------
        var title = Panel("TitlePanel", canvasGo.transform);
        Background(title, LoadSprite("Art/Backgrounds/title_bg.jpg"));
        Dim(title, 0.35f);
        var logo = Img("Logo", title, LoadSprite("Art/UI/logo_purple.png"));
        logo.preserveAspect = true;
        Place(logo.rectTransform, new Vector2(0.5f, 0.62f), new Vector2(1100, 280));
        var startBtn = FullButton("StartButton", title);
        var press = Label("TapToStart", title, font, "TAP TO START\n<size=28>タップでスタート</size>", 44);
        Place(press.rectTransform, new Vector2(0.5f, 0.22f), new Vector2(900, 160));
        press.raycastTarget = false;

        // ---------- ホーム ----------
        var home = Panel("HomePanel", canvasGo.transform);
        Background(home, LoadSprite("Art/Backgrounds/home_kiritou.jpg"));
        var menu = new GameObject("Menu", typeof(RectTransform), typeof(VerticalLayoutGroup)).GetComponent<RectTransform>();
        menu.SetParent(home, false);
        menu.anchorMin = menu.anchorMax = new Vector2(1f, 0.5f);
        menu.pivot = new Vector2(1f, 0.5f);
        menu.anchoredPosition = new Vector2(-80, -40);
        menu.sizeDelta = new Vector2(460, 520);
        var vlg = menu.GetComponent<VerticalLayoutGroup>();
        vlg.spacing = 22; vlg.childControlHeight = true; vlg.childControlWidth = true; vlg.childForceExpandHeight = true;

        // ---------- コントローラー ----------
        var ctrlGo = new GameObject("TitleHomeController");
        var ctrl = ctrlGo.AddComponent<TitleHomeController>();
        var bgm = ctrlGo.AddComponent<AudioSource>(); bgm.playOnAwake = false; bgm.loop = true; bgm.volume = 0.6f;
        var se = ctrlGo.AddComponent<AudioSource>(); se.playOnAwake = false;

        var so = new SerializedObject(ctrl);
        so.FindProperty("titlePanel").objectReferenceValue = title.gameObject;
        so.FindProperty("homePanel").objectReferenceValue = home.gameObject;
        so.FindProperty("bgmSource").objectReferenceValue = bgm;
        so.FindProperty("seSource").objectReferenceValue = se;
        so.FindProperty("titleBgm").objectReferenceValue = Clip("Audio/BGM/title_bgm.mp3");
        so.FindProperty("homeBgm").objectReferenceValue = Clip("Audio/BGM/kiritou_bgm.mp3");
        so.FindProperty("startSe").objectReferenceValue = Clip("Audio/SE/se_gamestart.mp3");
        so.FindProperty("tapSe").objectReferenceValue = Clip("Audio/SE/se_decide.mp3");
        so.ApplyModifiedPropertiesWithoutUndo();

        UnityEventTools.AddPersistentListener(startBtn.onClick, ctrl.ShowHome);
        foreach (var (en, jp) in new[] { ("Selectear", "ゲームスタート"), ("Story", "ストーリー"), ("Gacha", "ガチャ"), ("Shop", "ショップ") })
        {
            var b = MenuButton(en, jp, menu, font, en == "Selectear");
            UnityEventTools.AddStringPersistentListener(b.onClick, ctrl.OnMenuButton, en);
        }

        // 保存して Build Profiles のシーン一覧にも入れる
        EditorSceneManager.SaveScene(scene, ScenePath);
        var list = new System.Collections.Generic.List<EditorBuildSettingsScene>(EditorBuildSettings.scenes);
        if (!list.Exists(s => s.path == ScenePath)) list.Insert(0, new EditorBuildSettingsScene(ScenePath, true));
        EditorBuildSettings.scenes = list.ToArray();

        Selection.activeGameObject = ctrlGo;
        EditorUtility.DisplayDialog("Selectear", "タイトル＆ホームのシーンを作りました。\n▶（Play）を押して確かめてください。", "OK");
    }

    // ---- 画像を Sprite として読み込む設定 ----
    static void PrepareImports()
    {
        foreach (var guid in AssetDatabase.FindAssets("t:Texture2D", new[] { Root + "Art" }))
        {
            var path = AssetDatabase.GUIDToAssetPath(guid);
            if (AssetImporter.GetAtPath(path) is TextureImporter ti && ti.textureType != TextureImporterType.Sprite)
            {
                ti.textureType = TextureImporterType.Sprite;
                ti.spriteImportMode = SpriteImportMode.Single;
                ti.mipmapEnabled = false;
                ti.SaveAndReimport();
            }
        }
    }

    static Sprite LoadSprite(string p) => AssetDatabase.LoadAssetAtPath<Sprite>(Root + p);
    static AudioClip Clip(string p) => AssetDatabase.LoadAssetAtPath<AudioClip>(Root + p);

    static RectTransform Panel(string name, Transform parent)
    {
        var rt = new GameObject(name, typeof(RectTransform)).GetComponent<RectTransform>();
        rt.SetParent(parent, false);
        rt.anchorMin = Vector2.zero; rt.anchorMax = Vector2.one; rt.offsetMin = rt.offsetMax = Vector2.zero;
        return rt;
    }

    // 画面いっぱいに（はみ出す分は切る）背景を敷く
    static void Background(RectTransform panel, Sprite sprite)
    {
        var mask = new GameObject("BackgroundMask", typeof(RectTransform), typeof(RectMask2D)).GetComponent<RectTransform>();
        mask.SetParent(panel, false);
        mask.anchorMin = Vector2.zero; mask.anchorMax = Vector2.one; mask.offsetMin = mask.offsetMax = Vector2.zero;
        var img = Img("Background", mask, sprite);
        var fit = img.gameObject.AddComponent<AspectRatioFitter>();
        fit.aspectMode = AspectRatioFitter.AspectMode.EnvelopeParent;
        if (sprite != null) fit.aspectRatio = sprite.rect.width / sprite.rect.height;
        img.raycastTarget = false;
    }

    static void Dim(RectTransform panel, float alpha)
    {
        var d = Img("Dim", panel, null);
        d.color = new Color(0, 0, 0, alpha);
        Stretch(d.rectTransform);
        d.raycastTarget = false;
    }

    static Image Img(string name, Transform parent, Sprite sprite)
    {
        var img = new GameObject(name, typeof(RectTransform), typeof(Image)).GetComponent<Image>();
        img.transform.SetParent(parent, false);
        img.sprite = sprite;
        return img;
    }

    static Text Label(string name, Transform parent, Font font, string text, int size)
    {
        var t = new GameObject(name, typeof(RectTransform), typeof(Text)).GetComponent<Text>();
        t.transform.SetParent(parent, false);
        t.font = font; t.text = text; t.fontSize = size; t.supportRichText = true;
        t.alignment = TextAnchor.MiddleCenter; t.color = Color.white;
        t.horizontalOverflow = HorizontalWrapMode.Overflow; t.verticalOverflow = VerticalWrapMode.Overflow;
        var o = t.gameObject.AddComponent<Outline>(); o.effectColor = new Color(0.6f, 0.36f, 1f, 0.8f); o.effectDistance = new Vector2(2, -2);
        return t;
    }

    // 画面全体が押せる透明ボタン
    static Button FullButton(string name, Transform parent)
    {
        var img = Img(name, parent, null);
        img.color = new Color(0, 0, 0, 0);
        Stretch(img.rectTransform);
        return img.gameObject.AddComponent<Button>();
    }

    static Button MenuButton(string en, string jp, Transform parent, Font font, bool primary)
    {
        var img = Img(en + "Button", parent, null);
        img.color = primary ? new Color(0.55f, 0.36f, 1f, 0.85f) : new Color(0.06f, 0.03f, 0.13f, 0.82f);
        var outline = img.gameObject.AddComponent<Outline>();
        outline.effectColor = new Color(0.7f, 0.5f, 1f, 0.9f); outline.effectDistance = new Vector2(3, -3);
        var btn = img.gameObject.AddComponent<Button>();
        var colors = btn.colors; colors.highlightedColor = new Color(1, 1, 1, 1); colors.pressedColor = new Color(0.8f, 0.7f, 1f); btn.colors = colors;
        var t = Label("Text", img.transform, font, $"{en}\n<size=24>{jp}</size>", 46);
        Stretch(t.rectTransform);
        t.raycastTarget = false;
        return btn;
    }

    static void Stretch(RectTransform rt) { rt.anchorMin = Vector2.zero; rt.anchorMax = Vector2.one; rt.offsetMin = rt.offsetMax = Vector2.zero; }
    static void Place(RectTransform rt, Vector2 anchor, Vector2 size) { rt.anchorMin = rt.anchorMax = anchor; rt.sizeDelta = size; rt.anchoredPosition = Vector2.zero; }
}
#endif
