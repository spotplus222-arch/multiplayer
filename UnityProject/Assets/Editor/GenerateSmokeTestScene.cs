using UnityEditor;
using UnityEditor.Build;
using UnityEditor.Build.Reporting;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEngine.Rendering;
using System.IO;

namespace HuntWildGrounds.Editor
{
    /// <summary>
    /// Creates a deterministic technical scene so a fresh checkout has a buildable entry scene.
    /// Placeholder primitives are intentional and must not be mistaken for final realistic assets.
    /// </summary>
    [InitializeOnLoad]
    public sealed class GenerateSmokeTestScene : IPreprocessBuildWithReport
    {
        public int callbackOrder => -1000;
        private const string ScenePath = "Assets/Scenes/HuntSmokeTest.unity";

        static GenerateSmokeTestScene()
        {
            // Cloud Build can invoke BuildPlayer before the first editor delayCall.
            // Generate/register the scene synchronously during editor domain initialization.
            EnsureScene();
        }

        public void OnPreprocessBuild(BuildReport report)
        {
            EnsureScene();
        }

        [MenuItem("HUNT/Generate smoke-test scene")]
        public static void EnsureScene()
        {
            Directory.CreateDirectory("Assets/Scenes");
            if (File.Exists(ScenePath))
            {
                EnsureSceneIsInBuildSettings();
                return;
            }
            var scene = EditorSceneManager.NewScene(NewSceneSetup.EmptyScene, NewSceneMode.Single);

            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.48f, 0.56f, 0.62f);
            RenderSettings.ambientEquatorColor = new Color(0.28f, 0.32f, 0.27f);
            RenderSettings.ambientGroundColor = new Color(0.12f, 0.11f, 0.09f);
            RenderSettings.fog = true;
            RenderSettings.fogColor = new Color(0.48f, 0.54f, 0.52f);
            RenderSettings.fogMode = FogMode.ExponentialSquared;
            RenderSettings.fogDensity = 0.008f;

            var ground = GameObject.CreatePrimitive(PrimitiveType.Plane);
            ground.name = "TEMP_Ground_NotFinalArt";
            ground.transform.localScale = new Vector3(18f, 1f, 18f);
            ground.GetComponent<Renderer>().sharedMaterial = MakeMaterial(new Color(0.20f, 0.23f, 0.16f));

            var lightObject = new GameObject("Sun");
            var sun = lightObject.AddComponent<Light>();
            sun.type = LightType.Directional;
            sun.intensity = 1.15f;
            sun.shadows = LightShadows.Hard;
            lightObject.transform.rotation = Quaternion.Euler(42f, -32f, 0f);

            for (int i = 0; i < 65; i++)
            {
                float x = Mathf.Sin(i * 12.9898f) * 65f;
                float z = Mathf.Cos(i * 7.233f) * 65f;
                if (Mathf.Abs(x) < 8f && Mathf.Abs(z) < 8f) continue;
                float height = 7f + Mathf.Abs(Mathf.Sin(i * 3.17f)) * 7f;
                var trunk = GameObject.CreatePrimitive(PrimitiveType.Cylinder);
                trunk.name = "TEMP_TreeTrunk";
                trunk.transform.position = new Vector3(x, height * 0.5f, z);
                trunk.transform.localScale = new Vector3(0.65f, height * 0.5f, 0.65f);
                trunk.GetComponent<Renderer>().sharedMaterial = MakeMaterial(new Color(0.20f, 0.14f, 0.09f));

                var crown = GameObject.CreatePrimitive(PrimitiveType.Sphere);
                crown.name = "TEMP_TreeCrown";
                crown.transform.position = new Vector3(x, height + 3.5f, z);
                crown.transform.localScale = new Vector3(5f, 7f, 5f);
                crown.GetComponent<Renderer>().sharedMaterial = MakeMaterial(new Color(0.12f, 0.22f, 0.13f));
            }

            var hunter = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            hunter.name = "TEMP_HunterPlaceholder";
            hunter.transform.position = new Vector3(0f, 1f, 0f);
            hunter.GetComponent<Renderer>().sharedMaterial = MakeMaterial(new Color(0.25f, 0.28f, 0.22f));

            var deer = GameObject.CreatePrimitive(PrimitiveType.Capsule);
            deer.name = "TEMP_WildlifePlaceholder";
            deer.transform.position = new Vector3(5f, 1f, 15f);
            deer.transform.localScale = new Vector3(0.7f, 1.1f, 1.5f);
            deer.GetComponent<Renderer>().sharedMaterial = MakeMaterial(new Color(0.38f, 0.24f, 0.13f));

            var cameraObject = new GameObject("ThirdPersonCamera");
            var camera = cameraObject.AddComponent<Camera>();
            camera.tag = "MainCamera";
            camera.fieldOfView = 62f;
            cameraObject.transform.position = new Vector3(0f, 5f, -9f);
            cameraObject.transform.LookAt(hunter.transform.position + Vector3.up * 1.2f);

            var bootstrap = new GameObject("HUNT_Bootstrap");
            bootstrap.AddComponent<HuntWildGrounds.HuntBootstrap>();

            EditorSceneManager.SaveScene(scene, ScenePath);
            EnsureSceneIsInBuildSettings();
            AssetDatabase.SaveAssets();
            AssetDatabase.Refresh();
            Debug.Log("HUNT: Wild Grounds smoke-test scene generated. Replace TEMP objects with licensed production assets.");
        }

        private static void EnsureSceneIsInBuildSettings()
        {
            var scenes = EditorBuildSettings.scenes;
            foreach (var entry in scenes)
            {
                if (entry.path == ScenePath && entry.enabled)
                    return;
            }

            var updated = new EditorBuildSettingsScene[scenes.Length + 1];
            for (int i = 0; i < scenes.Length; i++)
                updated[i] = scenes[i];
            updated[scenes.Length] = new EditorBuildSettingsScene(ScenePath, true);
            EditorBuildSettings.scenes = updated;
        }

        private static Material MakeMaterial(Color color)
        {
            var shader = Shader.Find("Universal Render Pipeline/Lit");
            if (shader == null) shader = Shader.Find("Standard");
            var material = new Material(shader);
            material.color = color;
            return material;
        }
    }
}
