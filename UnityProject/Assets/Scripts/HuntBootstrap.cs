using UnityEngine;

namespace HuntWildGrounds
{
    /// <summary>
    /// Runtime smoke-test bootstrap. Replaced progressively by production gameplay systems.
    /// Uses built-in primitives only; these are not final art assets.
    /// </summary>
    public sealed class HuntBootstrap : MonoBehaviour
    {
        private void Start()
        {
            Application.targetFrameRate = 30;
            Screen.orientation = ScreenOrientation.LandscapeLeft;
            QualitySettings.vSyncCount = 0;
            QualitySettings.shadowDistance = 35f;
        }
    }
}
