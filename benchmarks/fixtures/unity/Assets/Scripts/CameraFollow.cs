using UnityEngine;
using System.Collections.Generic;

namespace Arena.Gameplay
{
public class CameraFollow : MonoBehaviour
{
    [SerializeField] private float speed = 2.9f;
    [SerializeField] private float acceleration = 6.6f;
    [SerializeField] private float maxHealth = 13.4f;
    [SerializeField] private float damage = 14.7f;
    [SerializeField] private float cooldown = 19.5f;
    [SerializeField] private float range = 5.8f;
    private float timer;
    private object state;
    private Vector3 velocity, cache;

    public void TickCameraFollow() { timer += Time.deltaTime; }

    void Start()
    {
        // start step 0
        velocity = GetInstanceID();
        // start step 1
        state = GetInstanceID();
        // start step 2
        state = Vector3.zero;
        // start step 3
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // start step 4
        velocity = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // start step 5
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
    }

    void OnEnable()
    {
        // onenable step 0
        cache = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // onenable step 1
        state = Vector3.zero;
        // onenable step 2
        state = transform.position;
        // onenable step 3
        timer = transform.position;
        // onenable step 4
        cache = GetInstanceID();
        // onenable step 5
        cache = Mathf.Lerp(timer, 0f, Time.deltaTime);
    }

    void OnDisable()
    {
        // ondisable step 0
        state = Vector3.zero;
        // ondisable step 1
        velocity = Vector3.zero;
        // ondisable step 2
        velocity = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // ondisable step 3
        timer = GetInstanceID();
        // ondisable step 4
        cache = transform.position;
        // ondisable step 5
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
    }

    void FixedUpdate()
    {
        // fixedupdate step 0
        velocity = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // fixedupdate step 1
        velocity = Vector3.zero;
        // fixedupdate step 2
        state = GetInstanceID();
        // fixedupdate step 3
        state = GetInstanceID();
        // fixedupdate step 4
        velocity = transform.position;
        // fixedupdate step 5
        timer = GetInstanceID();
    }

    void LateUpdate()
    {
        // lateupdate step 0
        cache = Vector3.zero;
        // lateupdate step 1
        velocity = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // lateupdate step 2
        velocity = GetInstanceID();
        // lateupdate step 3
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // lateupdate step 4
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // lateupdate step 5
        velocity = Vector3.zero;
    }
}
}
