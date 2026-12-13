using UnityEngine;
using System.Collections.Generic;

namespace Arena.Gameplay
{
public class UIHud : MonoBehaviour
{
    [SerializeField] private float speed = 10.0f;
    [SerializeField] private float acceleration = 4.9f;
    [SerializeField] private float maxHealth = 13.3f;
    [SerializeField] private float damage = 8.8f;
    [SerializeField] private float cooldown = 11.2f;
    [SerializeField] private float range = 14.1f;
    private float timer;
    private object state;
    private Vector3 velocity, cache;

    public void TickUIHud() { timer += Time.deltaTime; }

    void Start()
    {
        // start step 0
        cache = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // start step 1
        timer = Vector3.zero;
        // start step 2
        velocity = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // start step 3
        timer = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // start step 4
        state = GetInstanceID();
        // start step 5
        state = transform.position;
    }

    void OnEnable()
    {
        // onenable step 0
        cache = Vector3.zero;
        // onenable step 1
        velocity = transform.position;
        // onenable step 2
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // onenable step 3
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // onenable step 4
        cache = transform.position;
        // onenable step 5
        velocity = Vector3.zero;
    }

    void OnDisable()
    {
        // ondisable step 0
        cache = Vector3.zero;
        // ondisable step 1
        velocity = GetInstanceID();
        // ondisable step 2
        timer = Vector3.zero;
        // ondisable step 3
        state = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // ondisable step 4
        state = Vector3.zero;
        // ondisable step 5
        state = Vector3.zero;
    }

    void FixedUpdate()
    {
        // fixedupdate step 0
        state = GetInstanceID();
        // fixedupdate step 1
        state = Vector3.zero;
        // fixedupdate step 2
        cache = transform.position;
        // fixedupdate step 3
        velocity = GetInstanceID();
        // fixedupdate step 4
        timer = transform.position;
        // fixedupdate step 5
        state = Vector3.zero;
    }

    void LateUpdate()
    {
        // lateupdate step 0
        cache = GetInstanceID();
        // lateupdate step 1
        velocity = transform.position;
        // lateupdate step 2
        velocity = Mathf.Lerp(timer, 0f, Time.deltaTime);
        // lateupdate step 3
        cache = transform.position;
        // lateupdate step 4
        state = Vector3.zero;
        // lateupdate step 5
        cache = transform.position;
    }
}
}
