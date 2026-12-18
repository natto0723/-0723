using UnityEngine;

// タイトル画面とホーム画面の切り替え（同じシーンの中）と、それぞれのBGM
public class TitleHomeController : MonoBehaviour
{
    [SerializeField] GameObject titlePanel;
    [SerializeField] GameObject homePanel;

    [Header("Sound")]
    [SerializeField] AudioSource bgmSource;
    [SerializeField] AudioSource seSource;
    [SerializeField] AudioClip titleBgm;
    [SerializeField] AudioClip homeBgm;
    [SerializeField] AudioClip startSe;
    [SerializeField] AudioClip tapSe;

    void Start()
    {
        ShowTitle();
    }

    public void ShowTitle()
    {
        titlePanel.SetActive(true);
        homePanel.SetActive(false);
        PlayBgm(titleBgm);
    }

    // タイトルをタップしたとき
    public void ShowHome()
    {
        PlaySe(startSe);
        titlePanel.SetActive(false);
        homePanel.SetActive(true);
        PlayBgm(homeBgm);
    }

    // ホームのボタン（中身は次のステップで作る）
    public void OnMenuButton(string name)
    {
        PlaySe(tapSe);
        Debug.Log($"{name} が押されました（次のステップでシーン移動をつなぎます）");
    }

    void PlayBgm(AudioClip clip)
    {
        if (bgmSource == null || clip == null || bgmSource.clip == clip) return;
        bgmSource.clip = clip;
        bgmSource.loop = true;
        bgmSource.Play();
    }

    void PlaySe(AudioClip clip)
    {
        if (seSource != null && clip != null) seSource.PlayOneShot(clip);
    }
}
